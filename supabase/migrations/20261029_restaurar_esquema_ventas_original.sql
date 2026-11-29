-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261029205219 ('restaurar_esquema_ventas_original'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

-- Restaura public.ventas y sus dependencias segun supabase/schema/schema.sql
-- (el 29/10 se reemplazo por una tabla simplificada con DROP ... CASCADE).
-- Unico cambio respecto al original: descuento_global numeric(5,2) -> numeric(14,2),
-- porque guarda un MONTO en pesos (crear_pedido) y 5,2 desborda con descuentos > 999,99.

-- 0. Respaldo del unico registro actual (pedido de prueba). RLS activo y sin politicas: no se expone por la API.
create table public.backup_ventas_prueba_20261029 as select * from public.ventas;
alter table public.backup_ventas_prueba_20261029 enable row level security;

-- 1. Sacar la tabla simplificada (solo quita su FK desde mp_transacciones y sus 2 politicas propias)
drop table public.ventas cascade;

-- 2. Tabla original
create sequence public.ventas_id_venta_seq;

create table public.ventas (
  id_venta integer default nextval('public.ventas_id_venta_seq'::regclass) not null,
  operacion_id character varying(64) not null,
  id_cliente integer,
  fecha_venta timestamp without time zone default current_timestamp not null,
  subtotal numeric(14,2) default 0.00 not null,
  descuento_global numeric(14,2) default 0.00 not null,
  total numeric(14,2) default 0.00 not null,
  estado character varying(20) default 'CONFIRMADA'::character varying not null,
  motivo_anulacion text,
  usuario_responsable character varying(150) not null,
  fecha_registro timestamp without time zone default current_timestamp not null,
  canal character varying default 'MOSTRADOR'::character varying not null,
  id_medio_pedido integer,
  nota_pedido text,
  mp_payment_id text,
  costo_envio numeric(12,2) default 0 not null,
  envio_cobrado boolean default false not null,
  envio_medio text,
  constraint ventas_operacion_id_key unique (operacion_id),
  constraint ventas_pkey primary key (id_venta),
  constraint ventas_id_cliente_fkey foreign key (id_cliente) references public.clientes(id_cliente),
  constraint ventas_id_medio_pedido_fkey foreign key (id_medio_pedido) references public.medios_pago(id_medio),
  constraint ventas_costo_envio_check check (costo_envio >= 0)
);
alter sequence public.ventas_id_venta_seq owned by public.ventas.id_venta;

-- 3. La secuencia NO puede reutilizar los IDs de los pedidos viejos que quedaron en items_venta / pagos (2..19)
select setval('public.ventas_id_venta_seq', greatest(1,
  coalesce((select max(id_venta) from public.items_venta), 0),
  coalesce((select max(id_venta) from public.pagos), 0),
  coalesce((select max(id_venta) from public.backup_ventas_prueba_20261029), 0)), true);

-- 4. Indices
create index idx_ventas_cliente on public.ventas using btree (id_cliente);
create index idx_ventas_fecha on public.ventas using btree (fecha_venta desc);
create index ventas_id_medio_pedido_idx on public.ventas using btree (id_medio_pedido);
create unique index ventas_mp_payment_id_uq on public.ventas using btree (mp_payment_id) where (mp_payment_id is not null);

-- 5. RLS (identico al original)
alter table public.ventas enable row level security;
create policy web_ventas_ins on public.ventas as permissive for insert to authenticated with check (es_staff());
create policy web_ventas_sel on public.ventas as permissive for select to authenticated
  using (es_staff() or exists (select 1 from clientes c where c.id_cliente = ventas.id_cliente and c.user_id = auth.uid()));
create policy web_ventas_upd on public.ventas as permissive for update to authenticated using (es_admin()) with check (es_admin());

-- 6. Claves foraneas que apuntaban a ventas. items_venta y pagos tienen filas huerfanas (ids 2..19) -> NOT VALID:
--    se aplican a todo lo nuevo sin borrar ni rechazar lo historico.
alter table public.items_venta add constraint items_venta_id_venta_fkey foreign key (id_venta) references public.ventas(id_venta) on delete cascade not valid;
alter table public.pagos add constraint pagos_id_venta_fkey foreign key (id_venta) references public.ventas(id_venta) not valid;
alter table public.referidos add constraint referidos_id_venta_referido_fkey foreign key (id_venta_referido) references public.ventas(id_venta);
alter table public.referidos add constraint referidos_id_venta_premio_fkey foreign key (id_venta_premio) references public.ventas(id_venta);

-- 7. Politica de items_venta que dependia de ventas
create policy web_items_venta_sel on public.items_venta as permissive for select to authenticated
  using (exists (select 1 from public.ventas v where v.id_venta = items_venta.id_venta));

-- 8. Vista que usan el panel y "Mis pedidos"
create or replace view public.pedido_items as
 select i.id_venta, p.nombre, p.es_fraccion, p.tipo_fraccion, i.cantidad, i.precio_unitario, i.importe_total
   from items_venta i
     join ventas v on v.id_venta = i.id_venta
     join productos p on p.id_producto = i.id_producto
     left join clientes c on c.id_cliente = v.id_cliente
  where es_staff() or c.user_id = auth.uid();

-- 9. Trigger de referidos (migracion 20261025)
drop trigger if exists ventas_referidos on public.ventas;
create trigger ventas_referidos after update of estado on public.ventas
for each row when (old.estado is distinct from new.estado) execute function public.referidos_por_estado_venta();
