-- Ly 22/12: Vencimiento en la tarjeta de Stock rápido + vista "Todos los productos" solo para el perfil absoluta.

-- 1) panel_vender_datos suma 'vto' (productos.vencimiento). Solo agrega el campo.
do $m$
declare d text := pg_get_functiondef('public.panel_vender_datos()'::regprocedure); n text;
begin
  n := replace(d, $x$'sec', nullif(p.seccion,''),$x$, $x$'sec', nullif(p.seccion,''), 'vto', p.vencimiento,$x$);
  if n = d then raise exception 'no se encontró el lugar para agregar vto'; end if;
  execute n;
end $m$;

-- 2) Guardar o quitar el vencimiento (misma casilla que Stock rápido).
create or replace function public.panel_producto_vencimiento(p_id integer, p_fecha date)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_user text := public.panel_quien(); prod record;
begin
  if not public.panel_puede('stock') then raise exception 'sin acceso'; end if;
  if p_fecha is not null and (p_fecha < date '2000-01-01' or p_fecha > date '2100-12-31') then raise exception 'Fecha inválida'; end if;
  select * into prod from public.productos where id_producto = p_id for update;
  if not found then raise exception 'Producto inexistente'; end if;
  if prod.vencimiento is not distinct from p_fecha then return jsonb_build_object('id', p_id, 'vto', p_fecha); end if;
  update public.productos set vencimiento = p_fecha, fecha_actualizacion = now() where id_producto = p_id;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('PRODUCTOS', 'CAMBIAR_VENCIMIENTO', 'Producto '||p_id||': '||coalesce(to_char(prod.vencimiento,'DD/MM/YYYY'),'sin fecha')||' -> '||coalesce(to_char(p_fecha,'DD/MM/YYYY'),'sin fecha')||' (panel)', v_user);
  return jsonb_build_object('id', p_id, 'vto', p_fecha);
end $f$;
revoke all on function public.panel_producto_vencimiento(integer, date) from public, anon;
grant execute on function public.panel_producto_vencimiento(integer, date) to authenticated;

-- 3) Lista de todos los productos, todos los estados (solo absoluta).
create or replace function public.panel_todos_productos()
returns jsonb language plpgsql stable security definer set search_path to '' as $f$
begin
  if public.panel_perfil() is distinct from 'absoluta' then raise exception 'sin acceso'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', p.id_producto, 'n', p.nombre, 'cod', p.codigo_interno, 'ean', p.codigo_ean, 'c', p.categoria, 'm', p.marca,
      'e', p.estado, 's', p.stock_actual, 'fr', coalesce(p.es_fraccion,false), 'pa', p.id_producto_padre,
      'pn', pad.nombre, 'pe', pad.estado, 'nh', (select count(*) from public.productos h where h.id_producto_padre = p.id_producto),
      'ins', coalesce(p.es_insumo,false), 'web', coalesce(p.visible_web,false), 'pub', pr.precio_publico, 'rev', pr.precio_reventa,
      'cost', pr.costo_unitario, 'pv', coalesce(nullif(trim(pv.nombre_corto),''), pv.razon_social), 'vto', p.vencimiento,
      'dup', dd.id_producto is not null, 'img', coalesce(nullif(p.imagen_url,''), nullif(p.imagen_url_opcion,'')) is not null,
      'fa', p.fecha_actualizacion) order by lower(p.nombre), p.id_producto)
    from public.productos p
    left join public.productos pad on pad.id_producto = p.id_producto_padre
    left join public.precios pr on pr.id_producto = p.id_producto
    left join public.proveedores pv on pv.id_proveedor = p.id_proveedor
    left join public.panel_duplicado dd on dd.id_producto = p.id_producto), '[]'::jsonb);
end $f$;
revoke all on function public.panel_todos_productos() from public, anon;
grant execute on function public.panel_todos_productos() to authenticated;

-- 4) Ficha completa de un producto: todas sus columnas y todo lo que tiene relacionado (solo absoluta).
create or replace function public.panel_todos_producto(p_id integer)
returns jsonb language plpgsql stable security definer set search_path to '' as $f$
declare p public.productos;
begin
  if public.panel_perfil() is distinct from 'absoluta' then raise exception 'sin acceso'; end if;
  select * into p from public.productos where id_producto = p_id;
  if not found then raise exception 'Producto inexistente'; end if;
  return jsonb_build_object(
    'producto', to_jsonb(p),
    'precio', (select to_jsonb(pr) from public.precios pr where pr.id_producto = p_id order by pr.id_precio desc limit 1),
    'ofertas', coalesce((select jsonb_agg(to_jsonb(o) order by o.desde desc) from public.ofertas o where o.id_producto = p_id), '[]'::jsonb),
    'proveedor', (select coalesce(nullif(trim(x.nombre_corto),''), x.razon_social) from public.proveedores x where x.id_proveedor = p.id_proveedor),
    'padre', (select jsonb_build_object('id', x.id_producto, 'n', x.nombre, 'e', x.estado, 's', x.stock_actual) from public.productos x where x.id_producto = p.id_producto_padre),
    'hijos', coalesce((select jsonb_agg(jsonb_build_object('id', x.id_producto, 'n', x.nombre, 'e', x.estado, 's', x.stock_actual, 'q', x.cantidad_fraccion, 'tf', x.tipo_fraccion) order by x.cantidad_fraccion, x.id_producto) from public.productos x where x.id_producto_padre = p_id), '[]'::jsonb),
    'duplicado', (select jsonb_build_object('por', d.marcado_por, 'at', d.marcado_at) from public.panel_duplicado d where d.id_producto = p_id),
    'lista', (select to_jsonb(pp) - 'id_producto_real' || jsonb_build_object('proveedor', coalesce(pv.nombre_corto, pv.razon_social), 'lista', l.nombre_lista, 'fecha_lista', l.fecha_lista)
              from prueba.productos pp left join prueba.proveedores pv on pv.id_proveedor = pp.id_proveedor left join prueba.listas l on l.id_lista = pp.id_lista
              where pp.id_producto_real = p_id order by pp.id limit 1),
    'movimientos', coalesce((select jsonb_agg(m) from (select to_jsonb(ms) m from public.movimientos_stock ms where ms.id_producto = p_id order by ms.fecha_registro desc, ms.id_movimiento desc limit 10) z), '[]'::jsonb),
    'costos', coalesce((select jsonb_agg(c) from (select to_jsonb(h) c from public.historial_costos_producto h where h.id_producto = p_id order by h.fecha_documento desc nulls last, h.id_historial desc limit 10) z), '[]'::jsonb)
  );
end $f$;
revoke all on function public.panel_todos_producto(integer) from public, anon;
grant execute on function public.panel_todos_producto(integer) to authenticated;
