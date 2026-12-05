-- Depósito: restar stock de un paquete con motivo FRACCIONADO.
-- Solo resta (no suma a los hijos). Deja rastro en movimientos_stock (origen FRACCIONADO) y auditoria.
-- Correr en el SQL Editor de dtup-petshop. Sin esta función, /panel/deposito avisa que falta.
create or replace function public.restar_stock_fraccionado(p_id_producto integer, p_cantidad numeric, p_nota text default null)
returns numeric
language plpgsql
security definer
set search_path to 'public'
as $$
declare prod record; v_user text; v_nuevo numeric;
begin
  if not public.tiene_permiso('productos.stock') then raise exception 'No autorizado'; end if;
  if p_cantidad is null or p_cantidad <= 0 then raise exception 'La cantidad a restar tiene que ser mayor a 0'; end if;
  select * into prod from public.productos where id_producto = p_id_producto for update;
  if not found then raise exception 'Producto inexistente'; end if;
  if not prod.es_fraccion and p_cantidad <> trunc(p_cantidad) then raise exception '% se maneja por unidad entera', prod.nombre; end if;
  if coalesce(prod.stock_actual, 0) < p_cantidad then
    raise exception 'Stock insuficiente: % tiene % y se quiere restar %', prod.nombre, coalesce(prod.stock_actual, 0), p_cantidad;
  end if;
  select coalesce(nombre, auth.uid()::text) into v_user from public.perfiles where id = auth.uid();
  v_nuevo := coalesce(prod.stock_actual, 0) - p_cantidad;
  update public.productos set stock_actual = v_nuevo, fecha_actualizacion = now() where id_producto = p_id_producto;
  insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
  values (p_id_producto, 'SALIDA', p_cantidad, v_nuevo, 'FRACCIONADO', left(p_nota, 200), v_user);
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('STOCK', 'RESTAR_FRACCIONADO', 'Producto '||p_id_producto||': '||coalesce(prod.stock_actual,0)||' -> '||v_nuevo||' (fraccionado)', v_user);
  return v_nuevo;
end $$;

revoke all on function public.restar_stock_fraccionado(integer, numeric, text) from public, anon;
grant execute on function public.restar_stock_fraccionado(integer, numeric, text) to authenticated;
