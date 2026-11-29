-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261004232557 ('ingresar_mercaderia'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create or replace function public.ingresar_mercaderia(p_id_producto integer, p_cantidad numeric, p_nota text default null)
returns numeric language plpgsql security definer set search_path = public as $$
declare prod record; v_user text; v_nuevo numeric;
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  if p_cantidad is null or p_cantidad <= 0 then raise exception 'La cantidad debe ser mayor a cero'; end if;
  select * into prod from public.productos where id_producto = p_id_producto for update;
  if not found then raise exception 'Producto inexistente'; end if;
  if not prod.es_fraccion and p_cantidad <> trunc(p_cantidad) then raise exception '% se maneja por unidad entera', prod.nombre; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from public.perfiles where id = auth.uid();
  v_nuevo := prod.stock_actual + p_cantidad;
  update public.productos set stock_actual = v_nuevo, fecha_actualizacion = now() where id_producto = p_id_producto;
  insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
  values (p_id_producto, 'ENTRADA', p_cantidad, v_nuevo, 'INGRESO', p_nota, v_user);
  return v_nuevo;
end $$;
revoke all on function public.ingresar_mercaderia(integer, numeric, text) from public, anon;
grant execute on function public.ingresar_mercaderia(integer, numeric, text) to authenticated;
