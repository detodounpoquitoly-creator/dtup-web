-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261004095335 ('web_perfiles_ofertas_propuestas_rls'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create table public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text,
  telefono text,
  rol text not null default 'cliente' check (rol in ('cliente','vendedor','administrador')),
  created_at timestamptz not null default now()
);

create function public.rol_actual() returns text language sql stable security definer set search_path = public as
$$ select rol from public.perfiles where id = auth.uid() $$;
create function public.es_staff() returns boolean language sql stable security definer set search_path = public as
$$ select coalesce(public.rol_actual() in ('vendedor','administrador'), false) $$;
create function public.es_admin() returns boolean language sql stable security definer set search_path = public as
$$ select coalesce(public.rol_actual() = 'administrador', false) $$;

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as
$$ begin
  insert into public.perfiles (id, nombre) values (new.id, new.raw_user_meta_data->>'nombre');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.productos
  add column if not exists marca varchar,
  add column if not exists descripcion text,
  add column if not exists imagen_url text,
  add column if not exists visible_web boolean not null default false;
alter table public.ventas add column if not exists canal varchar not null default 'MOSTRADOR';
alter table public.clientes add column if not exists user_id uuid unique references public.perfiles(id);

create table public.ofertas (
  id_oferta integer generated always as identity primary key,
  id_producto integer not null references public.productos(id_producto) on delete cascade,
  precio_oferta numeric(12,2) not null check (precio_oferta >= 0),
  desde timestamptz not null default now(),
  hasta timestamptz,
  activa boolean not null default true
);
create table public.propuestas_compra (
  id_propuesta integer generated always as identity primary key,
  id_producto integer not null references public.productos(id_producto),
  cantidad_sugerida numeric(12,3) not null check (cantidad_sugerida > 0),
  motivo text,
  estado varchar not null default 'PENDIENTE' check (estado in ('PENDIENTE','APROBADA','DESCARTADA')),
  creado_por uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index on public.ofertas (id_producto);
create index on public.propuestas_compra (id_producto);
create index on public.clientes (user_id);

alter table public.perfiles enable row level security;
alter table public.ofertas enable row level security;
alter table public.propuestas_compra enable row level security;

create view public.catalogo_web as
select p.id_producto, p.nombre, p.marca, p.descripcion, p.imagen_url, p.categoria,
       p.es_fraccion, p.tipo_fraccion, pr.precio_publico, (p.stock_actual > 0) as disponible,
       (select o.precio_oferta from public.ofertas o
         where o.id_producto = p.id_producto and o.activa and o.desde <= now()
           and (o.hasta is null or o.hasta > now()) order by o.desde desc limit 1) as precio_oferta
from public.productos p left join public.precios pr on pr.id_producto = p.id_producto
where p.estado = 'ACTIVO' and p.visible_web;
grant select on public.catalogo_web to anon, authenticated;

create view public.panel_productos as
select p.id_producto, p.codigo_interno, p.nombre, p.marca, p.categoria, p.es_fraccion, p.tipo_fraccion,
       p.stock_actual, p.stock_minimo, p.estado, p.visible_web, pr.precio_publico, pr.precio_reventa
from public.productos p left join public.precios pr on pr.id_producto = p.id_producto
where public.es_staff();
grant select on public.panel_productos to authenticated;

create policy web_perfiles_sel on public.perfiles for select to authenticated using (id = auth.uid() or public.es_staff());
create policy web_perfiles_upd on public.perfiles for update to authenticated
  using (id = auth.uid() or public.es_admin()) with check (public.es_admin() or rol = public.rol_actual());

create policy web_ofertas_sel on public.ofertas for select to anon, authenticated
  using ((activa and desde <= now() and (hasta is null or hasta > now())) or public.es_staff());

do $$ declare t text; begin
  foreach t in array array['ofertas','propuestas_compra','usuarios_autorizados','historial_costos','auditoria',
    'proveedores','cuentas_proveedor','comprobantes_compra','items_compra','configuraciones_mapeo',
    'movimientos_cuenta_proveedor','pagos_proveedor','precios','medios_pago','productos',
    'movimientos_stock','ajustes_stock','alertas_stock'] loop
    execute format('create policy web_admin_all on public.%I for all to authenticated using (public.es_admin()) with check (public.es_admin())', t);
  end loop;
  foreach t in array array['productos','movimientos_stock','ajustes_stock','alertas_stock','pagos'] loop
    execute format('create policy web_staff_sel on public.%I for select to authenticated using (public.es_staff())', t);
  end loop;
end $$;

create policy web_medios_sel on public.medios_pago for select to authenticated using (true);
create policy web_pagos_ins on public.pagos for insert to authenticated with check (public.es_staff());

create policy web_clientes_sel on public.clientes for select to authenticated using (user_id = auth.uid() or public.es_staff());
create policy web_clientes_ins on public.clientes for insert to authenticated with check (public.es_staff());
create policy web_clientes_upd on public.clientes for update to authenticated using (public.es_staff()) with check (public.es_staff());

create policy web_ventas_sel on public.ventas for select to authenticated
  using (public.es_staff() or exists (select 1 from public.clientes c where c.id_cliente = ventas.id_cliente and c.user_id = auth.uid()));
create policy web_ventas_ins on public.ventas for insert to authenticated with check (public.es_staff());
create policy web_ventas_upd on public.ventas for update to authenticated using (public.es_staff()) with check (public.es_staff());

create policy web_items_venta_sel on public.items_venta for select to authenticated
  using (exists (select 1 from public.ventas v where v.id_venta = items_venta.id_venta));
create policy web_items_venta_ins on public.items_venta for insert to authenticated with check (public.es_staff());
