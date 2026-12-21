-- Ficha de Proveedores: productos del proveedor (Ly 21/12, captura "Lista y productos" de la prueba paralela).
-- Mismos datos que la prueba (prueba.productos: costo de lista, Desc01, Desc02, PPago e impuestos propios),
-- sin cambiar la estructura del esquema prueba. Proveedor de un producto = el de la prueba; si no está, productos.id_proveedor
-- (igual que Stock rápido). Quitar = sacarlo de la lista de ese proveedor; el producto no se borra.

create or replace function public.panel_proveedor_productos(p_id integer)
 returns jsonb language plpgsql stable security definer set search_path to ''
as $f$
begin
  if not public.panel_puede('proveedores') then raise exception 'sin acceso'; end if;
  return jsonb_build_object(
    'lista', (select jsonb_build_object('n', l.nombre_lista, 'f', l.fecha_lista) from prueba.listas l join prueba.proveedores v on v.id_proveedor = l.id_proveedor
              where v.id_proveedor_real = p_id order by l.fecha_lista desc nulls last, l.id_lista desc limit 1),
    'items', coalesce((select jsonb_agg(x order by lower(x->>'n')) from (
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
end $f$;

create or replace function public.panel_proveedor_producto_pct(p_prov integer, p_prod integer, p_campo text, p_valor numeric)
 returns jsonb language plpgsql security definer set search_path to ''
as $f$
declare v_user text := public.panel_quien(); n int; v_antes numeric;
begin
  if not public.panel_puede('proveedores') then raise exception 'sin acceso'; end if;
  if p_campo not in ('descuento_pct','descuento2_pct','pronto_pago_pct','iva_pct','percepcion_pct','retencion_pct') then raise exception 'Campo inválido'; end if;
  if p_valor is not null and (p_valor < 0 or p_valor > 100) then raise exception 'El porcentaje va de 0 a 100'; end if;
  if not exists (select 1 from prueba.productos pp join prueba.proveedores v on v.id_proveedor = pp.id_proveedor
                 where pp.id_producto_real = p_prod and v.id_proveedor_real = p_prov) then
    raise exception 'Este producto no tiene costo de lista cargado para este proveedor'; end if;
  execute format('select %I from prueba.productos where id_producto_real = $1', p_campo) into v_antes using p_prod;
  execute format('update prueba.productos set %I = $1 where id_producto_real = $2', p_campo) using p_valor, p_prod;
  get diagnostics n = row_count;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable, datos_anteriores, datos_nuevos)
  values ('PROVEEDORES','EDITAR_PCT_PRODUCTO','Producto '||p_prod||' (proveedor '||p_prov||'): '||p_campo||' (panel)', v_user,
          jsonb_build_object(p_campo, v_antes), jsonb_build_object(p_campo, p_valor));
  return jsonb_build_object('id', p_prod, 'campo', p_campo, 'valor', p_valor);
end $f$;

create or replace function public.panel_proveedor_producto_quitar(p_prov integer, p_prod integer)
 returns jsonb language plpgsql security definer set search_path to ''
as $f$
declare v_user text := public.panel_quien(); a int := 0; b int := 0;
begin
  if not public.panel_puede('proveedores') then raise exception 'sin acceso'; end if;
  update prueba.productos pp set id_proveedor = null from prueba.proveedores v
   where v.id_proveedor = pp.id_proveedor and v.id_proveedor_real = p_prov and pp.id_producto_real = p_prod;
  get diagnostics a = row_count;
  update public.productos set id_proveedor = null, fecha_actualizacion = now() where id_producto = p_prod and id_proveedor = p_prov;
  get diagnostics b = row_count;
  if a = 0 and b = 0 then raise exception 'Ese producto no está en la lista de este proveedor'; end if;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('PRODUCTOS','QUITAR_PROVEEDOR','Producto '||p_prod||': quitado de la lista del proveedor '||p_prov||' (panel; el producto no se borra)', v_user);
  return jsonb_build_object('id', p_prod);
end $f$;

create or replace function public.panel_proveedor_producto_agregar(p_prov integer, p_prod integer)
 returns jsonb language plpgsql security definer set search_path to ''
as $f$
declare v_user text := public.panel_quien(); prod record; v_pp integer; v_viejo integer;
begin
  if not public.panel_puede('proveedores') then raise exception 'sin acceso'; end if;
  if not exists (select 1 from public.proveedores where id_proveedor = p_prov) then raise exception 'Proveedor inexistente'; end if;
  select * into prod from public.productos where id_producto = p_prod for update;
  if not found or prod.estado = 'BORRADO' then raise exception 'Producto inexistente'; end if;
  select coalesce((select v.id_proveedor_real from prueba.productos pp join prueba.proveedores v on v.id_proveedor = pp.id_proveedor
                   where pp.id_producto_real = p_prod and v.id_proveedor_real is not null limit 1), prod.id_proveedor) into v_viejo;
  if v_viejo = p_prov then raise exception 'Ese producto ya está en la lista de este proveedor'; end if;
  select id_proveedor into v_pp from prueba.proveedores where id_proveedor_real = p_prov order by id_proveedor limit 1;
  update prueba.productos set id_proveedor = v_pp where id_producto_real = p_prod;
  update public.productos set id_proveedor = p_prov, fecha_actualizacion = now() where id_producto = p_prod;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('PRODUCTOS','CAMBIAR_PROVEEDOR','Producto '||p_prod||': proveedor '||coalesce(v_viejo::text,'sin proveedor')||' -> '||p_prov||' (panel, ficha de proveedores)', v_user);
  return jsonb_build_object('id', p_prod, 'antes', v_viejo);
end $f$;

create or replace function public.panel_proveedor_buscar_productos(p_q text)
 returns jsonb language plpgsql stable security definer set search_path to ''
as $f$
declare q text := lower(trim(coalesce(p_q,'')));
begin
  if not public.panel_puede('proveedores') then raise exception 'sin acceso'; end if;
  if length(q) < 2 then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(x) from (
    select jsonb_build_object('id', p.id_producto, 'n', p.nombre, 'e', p.estado,
      'pv', (select coalesce(nullif(trim(r.nombre_corto),''), r.razon_social) from public.proveedores r where r.id_proveedor =
              coalesce((select v.id_proveedor_real from prueba.productos pp join prueba.proveedores v on v.id_proveedor = pp.id_proveedor
                        where pp.id_producto_real = p.id_producto and v.id_proveedor_real is not null limit 1), p.id_proveedor))) x
    from public.productos p
    where p.estado <> 'BORRADO' and (lower(p.nombre) like '%'||q||'%' or p.codigo_ean = trim(p_q))
    order by lower(p.nombre) limit 30) s), '[]'::jsonb);
end $f$;

revoke all on function public.panel_proveedor_productos(integer) from public, anon;
revoke all on function public.panel_proveedor_producto_pct(integer,integer,text,numeric) from public, anon;
revoke all on function public.panel_proveedor_producto_quitar(integer,integer) from public, anon;
revoke all on function public.panel_proveedor_producto_agregar(integer,integer) from public, anon;
revoke all on function public.panel_proveedor_buscar_productos(text) from public, anon;
grant execute on function public.panel_proveedor_productos(integer) to authenticated;
grant execute on function public.panel_proveedor_producto_pct(integer,integer,text,numeric) to authenticated;
grant execute on function public.panel_proveedor_producto_quitar(integer,integer) to authenticated;
grant execute on function public.panel_proveedor_producto_agregar(integer,integer) to authenticated;
grant execute on function public.panel_proveedor_buscar_productos(text) to authenticated;
