-- Ly 22/12: costo único por proveedor (Ingreso / Lista / Web), Ingreso como fuente y último ingreso al lado del costo.
alter table public.panel_proveedor_ficha
  add column if not exists costo_fuente text check (costo_fuente in ('ingreso','lista','web')),
  add column if not exists ingreso_iva_con boolean not null default false;

-- Precarga con lo que ya hay: Balros Web (su dibujo); con una sola prendida, esa; con las dos o ninguna, sin elegir.
with antes as (select id_proveedor, to_jsonb(f) j from public.panel_proveedor_ficha f where costo_fuente is null),
upd as (
  update public.panel_proveedor_ficha f set costo_fuente = case
      when f.id_proveedor = 8 then 'web'
      when coalesce(f.web_on,false) and not coalesce(f.lista_on,false) then 'web'
      when coalesce(f.lista_on,false) and not coalesce(f.web_on,false) then 'lista' end
  where f.costo_fuente is null and (f.id_proveedor = 8 or coalesce(f.web_on,false) <> coalesce(f.lista_on,false))
  returning f.*)
insert into public.auditoria (modulo, accion, descripcion, usuario_responsable, datos_anteriores, datos_nuevos)
select 'PROVEEDORES','PRECARGA_COSTO_FUENTE','Proveedor '||u.id_proveedor||': costo sale de '||u.costo_fuente||' (precarga con los datos de la ficha)','Claude (pedido de Ly)', a.j, to_jsonb(u)
from upd u join antes a using (id_proveedor);

create or replace function public.panel_proveedor_ficha_guardar(p_id integer, p_f jsonb)
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare v_user text := public.panel_quien(); antes jsonb; r public.panel_proveedor_ficha;
  num_ok boolean;
begin
  if not public.panel_puede('proveedores') then raise exception 'sin acceso'; end if;
  if not exists (select 1 from public.proveedores where id_proveedor = p_id) then raise exception 'Proveedor inexistente'; end if;
  if jsonb_typeof(p_f) <> 'object' then raise exception 'datos inválidos'; end if;
  if p_f ? 'costo_fuente' and p_f->>'costo_fuente' is not null and p_f->>'costo_fuente' not in ('ingreso','lista','web') then raise exception 'Fuente de costo inválida'; end if;
  select to_jsonb(f) into antes from public.panel_proveedor_ficha f where id_proveedor = p_id;
  insert into public.panel_proveedor_ficha (id_proveedor) values (p_id) on conflict do nothing;
  select * into r from public.panel_proveedor_ficha where id_proveedor = p_id;
  r := jsonb_populate_record(r, p_f - 'id_proveedor' - 'modificado_at' - 'modificado_por');
  if r.lista_link is not null then r.lista_link := nullif(left(trim(r.lista_link),1000),''); end if;
  if r.web_link is not null then r.web_link := nullif(left(trim(r.web_link),1000),''); end if;
  if r.web_usuario is not null then r.web_usuario := nullif(left(trim(r.web_usuario),120),''); end if;
  num_ok := coalesce(r.lista_iva_pct,0) between 0 and 100 and coalesce(r.lista_piibb_pct,0) between 0 and 100 and coalesce(r.lista_piva_pct,0) between 0 and 100
        and coalesce(r.web_iva_pct,0) between 0 and 100 and coalesce(r.web_piibb_pct,0) between 0 and 100 and coalesce(r.web_piva_pct,0) between 0 and 100;
  if not num_ok then raise exception 'Los porcentajes van de 0 a 100'; end if;
  update public.panel_proveedor_ficha set
    alta = r.alta, lista_on = r.lista_on, lista_fuente = r.lista_fuente, lista_link = r.lista_link,
    lista_iva_con = r.lista_iva_con, lista_iva_pct = r.lista_iva_pct, lista_piibb_con = r.lista_piibb_con, lista_piibb_pct = r.lista_piibb_pct,
    lista_piva_con = r.lista_piva_con, lista_piva_pct = r.lista_piva_pct,
    web_on = r.web_on, web_link = r.web_link, web_usuario = r.web_usuario,
    web_iva_con = r.web_iva_con, web_iva_pct = r.web_iva_pct, web_piibb_con = r.web_piibb_con, web_piibb_pct = r.web_piibb_pct,
    web_piva_con = r.web_piva_con, web_piva_pct = r.web_piva_pct,
    costo_fuente = r.costo_fuente, ingreso_iva_con = coalesce(r.ingreso_iva_con,false),
    actualizar = r.actualizar, recordatorio_dias = r.recordatorio_dias, modificado_at = now(), modificado_por = v_user
  where id_proveedor = p_id;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable, datos_anteriores, datos_nuevos)
  select 'PROVEEDORES','EDITAR_FICHA','Proveedor '||p_id||': ficha de costos (panel)', v_user, antes, to_jsonb(f) from public.panel_proveedor_ficha f where id_proveedor = p_id;
  return (select to_jsonb(f) - 'id_proveedor' from public.panel_proveedor_ficha f where id_proveedor = p_id);
end $function$;

-- Último ingreso de cada producto con este proveedor (comprobante aprobado más nuevo): precio con descuentos, sin IVA, más su IVA.
create or replace function public.panel_proveedor_productos(p_id integer)
 returns jsonb language plpgsql stable security definer set search_path to ''
as $function$
begin
  if not public.panel_puede('proveedores') then raise exception 'sin acceso'; end if;
  return jsonb_build_object(
    'lista', (select jsonb_build_object('n', l.nombre_lista, 'f', l.fecha_lista) from prueba.listas l join prueba.proveedores v on v.id_proveedor = l.id_proveedor
              where v.id_proveedor_real = p_id order by l.fecha_lista desc nulls last, l.id_lista desc limit 1),
    'items', coalesce((select jsonb_agg(s.x || coalesce((
        select jsonb_build_object('ui', round(i.precio_unitario * (1 - coalesce(i.descuento_pct,0)/100) * (1 - coalesce(i.descuento_02_pct,0)/100) * (1 - coalesce(i.descuento_03_pct,0)/100), 2),
          'uiva', i.iva_pct, 'uf', c.fecha_comprobante, 'un', c.numero_comprobante)
        from public.items_compra i join public.comprobantes_compra c on c.id_comprobante = i.id_comprobante
        where c.id_proveedor = p_id and c.estado = 'APROBADO' and i.id_producto = (s.x->>'id')::int and i.precio_unitario is not null
        order by c.fecha_comprobante desc nulls last, c.id_comprobante desc limit 1), '{}'::jsonb) order by lower(s.x->>'n')) from (
      select jsonb_build_object('id', p.id_producto, 'n', p.nombre, 'e', p.estado, 'pr', true, 'c', pp.costo_lista,
        'd1', pp.descuento_pct, 'd2', pp.descuento2_pct, 'pp', pp.pronto_pago_pct, 'iva', pp.iva_pct, 'piibb', pp.percepcion_pct, 'piva', pp.retencion_pct) x
      from prueba.productos pp join prueba.proveedores v on v.id_proveedor = pp.id_proveedor
      join public.productos p on p.id_producto = pp.id_producto_real
      where v.id_proveedor_real = p_id and p.estado <> 'BORRADO'
      union all
      select jsonb_build_object('id', p.id_producto, 'n', p.nombre, 'e', p.estado, 'pr', false, 'c', null,
        'd1', null, 'd2', null, 'pp', null, 'iva', null, 'piibb', null, 'piva', null)
      from public.productos p
      where p.id_proveedor = p_id and p.estado <> 'BORRADO'
        and not exists (select 1 from prueba.productos q where q.id_producto_real = p.id_producto)
    ) s), '[]'::jsonb));
end $function$;
