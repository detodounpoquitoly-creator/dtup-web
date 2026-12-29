create table if not exists public.panel_compra (
  id_producto integer primary key references public.productos(id_producto),
  cantidad numeric not null default 1 check (cantidad > 0 and cantidad <= 99999),
  id_proveedor integer references public.proveedores(id_proveedor),
  enviado_por text not null,
  enviado_at timestamptz not null default now(),
  marcado_por text,
  marcado_at timestamptz
);
create table if not exists public.panel_compra_pedido (
  id_proveedor integer primary key references public.proveedores(id_proveedor),
  listo boolean not null default false,
  por text, at timestamptz
);
create table if not exists public.panel_proveedor_envio (
  id_proveedor integer primary key references public.proveedores(id_proveedor),
  realiza boolean,
  costo_on boolean not null default false,
  costo numeric check (costo is null or (costo >= 0 and costo <= 99999999)),
  por text, at timestamptz
);
alter table public.panel_compra enable row level security;
alter table public.panel_compra_pedido enable row level security;
alter table public.panel_proveedor_envio enable row level security;

create or replace function public.panel_compra_ok() returns boolean language sql stable security definer set search_path to '' as $$
  select coalesce(public.panel_perfil(),'') in ('absoluta','administrador');
$$;

create or replace function public.panel_compra_lista() returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare r jsonb; pv jsonb;
begin
  if not public.panel_compra_ok() then raise exception 'sin acceso'; end if;
  with it as (
    select c.*, p.nombre, p.stock_actual, p.id_proveedor pv_prod from public.panel_compra c join public.productos p using (id_producto)
  ), cand as (
    select it.id_producto, x.pv from it, lateral (
      select it.pv_prod pv union
      select a.id_proveedor from public.panel_producto_alternativa a where a.id_producto=it.id_producto and a.id_proveedor is not null union
      select w.id_proveedor from public.panel_costo_web w where w.id_producto=it.id_producto and w.id_proveedor is not null union
      select c2.id_proveedor from public.items_compra i join public.comprobantes_compra c2 using (id_comprobante) where i.id_producto=it.id_producto and c2.estado='APROBADO' union
      select it.id_proveedor
    ) x where x.pv is not null
  ), provj as (
    select cd.id_producto, jsonb_agg(jsonb_build_object(
      'pv', cd.pv,
      'ing', (select jsonb_build_object('c', round((i.importe_total*(1+coalesce(i.iva_pct,0)/100)+coalesce(i.perc_iva,0)+coalesce(i.perc_iibb,0))/nullif(i.cantidad*coalesce(nullif(i.factor_unidad,0),1),0),2), 'f', c3.fecha_comprobante)
              from public.items_compra i join public.comprobantes_compra c3 using (id_comprobante)
              where i.id_producto=cd.id_producto and c3.id_proveedor=cd.pv and c3.estado='APROBADO' and c3.tipo_comprobante not ilike 'NOTA_%' and i.cantidad>0
              order by c3.fecha_comprobante desc nulls last, i.id_item desc limit 1),
      'web', (select jsonb_build_object('c', round(case when w.iva_incluido then w.precio_web else w.precio_web*1.21 end,2), 'f', w.fecha, 'fu', w.fuente, 'link', w.link, 'nota', w.nota)
              from public.panel_costo_web w where w.id_producto=cd.id_producto and w.id_proveedor=cd.pv),
      'alt', (select jsonb_build_object('link', a.link, 'nota', a.nota) from public.panel_producto_alternativa a where a.id_producto=cd.id_producto and a.id_proveedor=cd.pv limit 1),
      'ficha', (select cd.pv = it2.pv_prod from it it2 where it2.id_producto=cd.id_producto)
    ) order by cd.pv) j from cand cd group by cd.id_producto
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', it.id_producto, 'n', it.nombre, 'stock', it.stock_actual, 'cant', it.cantidad, 'pv', it.id_proveedor,
    'por', it.enviado_por, 'at', it.enviado_at, 'mpor', it.marcado_por, 'mat', it.marcado_at,
    'ult', (select jsonb_build_object('pv', c4.id_proveedor, 'f', c4.fecha_comprobante) from public.items_compra i join public.comprobantes_compra c4 using (id_comprobante)
            where i.id_producto=it.id_producto and c4.estado='APROBADO' and c4.tipo_comprobante not ilike 'NOTA_%' order by c4.fecha_comprobante desc nulls last, i.id_item desc limit 1),
    'provs', coalesce(pj.j,'[]'::jsonb)) order by it.nombre), '[]'::jsonb)
  into r from it left join provj pj using (id_producto);

  select coalesce(jsonb_object_agg(pr.id_proveedor::text, jsonb_build_object(
    'n', coalesce(nullif(trim(pr.nombre_corto),''), pr.razon_social),
    'web', coalesce(nullif(f.web_link,''), nullif(pr.web,'')),
    'realiza', e.realiza, 'costo_on', coalesce(e.costo_on,false), 'costo', e.costo,
    'listo', coalesce(pd.listo,false))), '{}'::jsonb)
  into pv
  from public.proveedores pr
  left join public.panel_proveedor_ficha f on f.id_proveedor=pr.id_proveedor
  left join public.panel_proveedor_envio e on e.id_proveedor=pr.id_proveedor
  left join public.panel_compra_pedido pd on pd.id_proveedor=pr.id_proveedor
  where pr.id_proveedor in (select (x->>'pv')::int from jsonb_array_elements(r) y, jsonb_array_elements(y->'provs') x
                            union select (y->'ult'->>'pv')::int from jsonb_array_elements(r) y);
  return jsonb_build_object('items', r, 'provs', pv, 'yo', public.panel_perfil());
end $$;

create or replace function public.panel_compra_poner(p_id integer, p_on boolean) returns jsonb language plpgsql security definer set search_path to '' as $$
declare v_user text := coalesce(public.panel_quien(),'panel'); v_nom text;
begin
  if not public.panel_compra_ok() then raise exception 'sin acceso'; end if;
  if p_on is null then raise exception 'Falta prender o apagar'; end if;
  select nombre into v_nom from public.productos where id_producto=p_id;
  if not found then raise exception 'Producto inexistente'; end if;
  if p_on then
    insert into public.panel_compra (id_producto, enviado_por) values (p_id, v_user) on conflict (id_producto) do nothing;
  else
    delete from public.panel_compra where id_producto=p_id;
  end if;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('COMPRAS', case when p_on then 'PARA_COMPRAS' else 'SACADO_DE_COMPRAS' end, 'Producto '||p_id||' ('||coalesce(v_nom,'')||')', v_user);
  return coalesce((select jsonb_agg(id_producto) from public.panel_compra), '[]'::jsonb);
end $$;

create or replace function public.panel_compra_ids() returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if not public.panel_compra_ok() then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(id_producto) from public.panel_compra), '[]'::jsonb);
end $$;

create or replace function public.panel_compra_marcar(p_id integer, p_pv integer, p_cant numeric) returns jsonb language plpgsql security definer set search_path to '' as $$
declare v_user text := coalesce(public.panel_quien(),'panel'); v_nom text;
begin
  if not public.panel_compra_ok() then raise exception 'sin acceso'; end if;
  if p_cant is null or p_cant <= 0 or p_cant > 99999 then raise exception 'Cantidad inválida'; end if;
  if p_pv is not null and not exists (select 1 from public.proveedores where id_proveedor=p_pv) then raise exception 'Proveedor inexistente'; end if;
  update public.panel_compra set cantidad=p_cant, id_proveedor=p_pv,
    marcado_por=case when p_pv is null then null else v_user end, marcado_at=case when p_pv is null then null else now() end
  where id_producto=p_id;
  if not found then raise exception 'El producto no está en Para compras'; end if;
  select nombre into v_nom from public.productos where id_producto=p_id;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('COMPRAS', case when p_pv is null then 'DESMARCADO' else 'MARCADO_PARA_COMPRAR' end,
          'Producto '||p_id||' ('||coalesce(v_nom,'')||') · cantidad '||p_cant||coalesce(' · proveedor '||p_pv,''), v_user);
  return public.panel_compra_lista();
end $$;

create or replace function public.panel_compra_cantidad(p_id integer, p_cant numeric) returns jsonb language plpgsql security definer set search_path to '' as $$
declare v_user text := coalesce(public.panel_quien(),'panel');
begin
  if not public.panel_compra_ok() then raise exception 'sin acceso'; end if;
  if p_cant is null or p_cant <= 0 or p_cant > 99999 then raise exception 'Cantidad inválida'; end if;
  update public.panel_compra set cantidad=p_cant where id_producto=p_id;
  if not found then raise exception 'El producto no está en Para compras'; end if;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable) values ('COMPRAS','CANTIDAD','Producto '||p_id||' · cantidad '||p_cant, v_user);
  return public.panel_compra_lista();
end $$;

create or replace function public.panel_compra_envio(p_pv integer, p_realiza boolean, p_costo_on boolean, p_costo numeric) returns jsonb language plpgsql security definer set search_path to '' as $$
declare v_user text := coalesce(public.panel_quien(),'panel');
begin
  if coalesce(public.panel_perfil(),'') <> 'absoluta' then raise exception 'Solo Ly cambia el envío del proveedor'; end if;
  if not exists (select 1 from public.proveedores where id_proveedor=p_pv) then raise exception 'Proveedor inexistente'; end if;
  if p_costo is not null and (p_costo < 0 or p_costo > 99999999) then raise exception 'Importe inválido'; end if;
  insert into public.panel_proveedor_envio (id_proveedor, realiza, costo_on, costo, por, at)
  values (p_pv, p_realiza, coalesce(p_costo_on,false), case when coalesce(p_costo_on,false) then p_costo else null end, v_user, now())
  on conflict (id_proveedor) do update set realiza=excluded.realiza, costo_on=excluded.costo_on, costo=excluded.costo, por=excluded.por, at=excluded.at;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('COMPRAS','ENVIO_PROVEEDOR','Proveedor '||p_pv||' · realiza '||coalesce(p_realiza::text,'sin definir')||' · costo '||case when coalesce(p_costo_on,false) then coalesce(p_costo::text,'0') else 'no' end, v_user);
  return public.panel_compra_lista();
end $$;

create or replace function public.panel_compra_pedido(p_pv integer, p_on boolean) returns jsonb language plpgsql security definer set search_path to '' as $$
declare v_user text := coalesce(public.panel_quien(),'panel');
begin
  if not public.panel_compra_ok() then raise exception 'sin acceso'; end if;
  if p_on is null then raise exception 'Falta marcar o desmarcar'; end if;
  if not exists (select 1 from public.proveedores where id_proveedor=p_pv) then raise exception 'Proveedor inexistente'; end if;
  insert into public.panel_compra_pedido (id_proveedor, listo, por, at) values (p_pv, p_on, v_user, now())
  on conflict (id_proveedor) do update set listo=excluded.listo, por=excluded.por, at=excluded.at;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('COMPRAS', case when p_on then 'PEDIDO_MARCADO' else 'PEDIDO_DESMARCADO' end, 'Proveedor '||p_pv, v_user);
  return public.panel_compra_lista();
end $$;

revoke all on function public.panel_compra_lista(), public.panel_compra_poner(integer,boolean), public.panel_compra_ids(), public.panel_compra_marcar(integer,integer,numeric), public.panel_compra_cantidad(integer,numeric), public.panel_compra_envio(integer,boolean,boolean,numeric), public.panel_compra_pedido(integer,boolean), public.panel_compra_ok() from public, anon;
grant execute on function public.panel_compra_lista(), public.panel_compra_poner(integer,boolean), public.panel_compra_ids(), public.panel_compra_marcar(integer,integer,numeric), public.panel_compra_cantidad(integer,numeric), public.panel_compra_envio(integer,boolean,boolean,numeric), public.panel_compra_pedido(integer,boolean), public.panel_compra_ok() to authenticated, service_role;
