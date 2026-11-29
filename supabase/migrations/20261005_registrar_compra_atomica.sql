-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261005002615 ('registrar_compra_atomica'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create or replace function public.registrar_compra(
  p_id_proveedor integer, p_tipo text, p_numero text, p_fecha date,
  p_items jsonb, p_total_iva numeric default 0, p_percepciones numeric default 0)
returns integer language plpgsql security definer set search_path = public as $$
declare
  it jsonb; prod record; pr record; v_user text; v_id integer;
  v_sub numeric := 0; v_total numeric; v_imp numeric; v_cant numeric; v_cost numeric; v_desc numeric;
  v_nuevo numeric; v_pp numeric; v_prev numeric;
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  if not exists (select 1 from proveedores where id_proveedor = p_id_proveedor and estado = 'ACTIVO') then raise exception 'Proveedor inexistente o inactivo'; end if;
  if coalesce(trim(p_tipo),'') = '' or coalesce(trim(p_numero),'') = '' then raise exception 'Faltan tipo o número de comprobante'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'La compra no tiene ítems'; end if;
  if exists (select 1 from comprobantes_compra where id_proveedor = p_id_proveedor and tipo_comprobante = p_tipo and numero_comprobante = p_numero) then
    raise exception 'El comprobante % % ya fue registrado para este proveedor', p_tipo, p_numero; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from perfiles where id = auth.uid();

  for it in select * from jsonb_array_elements(p_items) loop
    v_cant := (it->>'cantidad')::numeric; v_cost := (it->>'precio_unitario')::numeric; v_desc := coalesce((it->>'descuento_pct')::numeric, 0);
    if v_cant is null or v_cant <= 0 then raise exception 'Cantidad inválida'; end if;
    if v_cost is null or v_cost < 0 then raise exception 'Costo inválido'; end if;
    if v_desc < 0 or v_desc > 100 then raise exception 'Descuento inválido'; end if;
    v_sub := v_sub + v_cant * v_cost * (1 - v_desc/100);
  end loop;
  v_total := v_sub + coalesce(p_total_iva,0) + coalesce(p_percepciones,0);

  insert into comprobantes_compra (id_proveedor, tipo_comprobante, numero_comprobante, fecha_comprobante, subtotal, total_iva, total_percepciones, total_comprobante, estado, usuario_responsable)
  values (p_id_proveedor, p_tipo, p_numero, p_fecha, v_sub, coalesce(p_total_iva,0), coalesce(p_percepciones,0), v_total, 'APROBADO', v_user)
  returning id_comprobante into v_id;

  for it in select * from jsonb_array_elements(p_items) loop
    v_cant := (it->>'cantidad')::numeric; v_cost := (it->>'precio_unitario')::numeric; v_desc := coalesce((it->>'descuento_pct')::numeric, 0);
    v_imp := v_cant * v_cost * (1 - v_desc/100);
    select * into prod from productos where id_producto = (it->>'id_producto')::int for update;
    if not found then raise exception 'Producto inexistente'; end if;
    if not prod.es_fraccion and v_cant <> trunc(v_cant) then raise exception '% se maneja por unidad entera', prod.nombre; end if;

    insert into items_compra (id_comprobante, id_producto, descripcion_original, cantidad, precio_unitario, descuento_pct, importe_total, estado_coincidencia)
    values (v_id, prod.id_producto, prod.nombre, v_cant, v_cost, v_desc, v_imp, 'COINCIDE');

    -- costo efectivo por unidad (con descuento)
    v_cost := v_cost * (1 - v_desc/100);
    select * into pr from precios where id_producto = prod.id_producto limit 1;
    if not found then
      insert into precios (id_producto, costo_unitario, fecha_actualizacion) values (prod.id_producto, v_cost, now());
    elsif coalesce(pr.costo_unitario,0) <> v_cost then
      update precios set costo_unitario = v_cost,
        precio_publico  = case when coalesce(pr.margen_publico,0)  > 0 then ceil(v_cost * (1 + pr.margen_publico/100) / 100) * 100 else pr.precio_publico end,
        precio_reventa  = case when coalesce(pr.margen_reventa,0) > 0 then v_cost * (1 + pr.margen_reventa/100) else pr.precio_reventa end,
        fecha_actualizacion = now()
      where id_precio = pr.id_precio;
      insert into historial_costos (id_producto, costo_anterior, costo_nuevo, origen_cambio, usuario_responsable)
      values (prod.id_producto, coalesce(pr.costo_unitario,0), v_cost, 'COMPRA', v_user);
    end if;

    v_nuevo := prod.stock_actual + v_cant;
    update productos set stock_actual = v_nuevo, fecha_actualizacion = now() where id_producto = prod.id_producto;
    insert into movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
    values (prod.id_producto, 'ENTRADA', v_cant, v_nuevo, 'COMPRA', v_id::text, v_user);
  end loop;

  update cuentas_proveedor set saldo_deuda = coalesce(saldo_deuda,0) + v_total, fecha_actualizacion = now() where id_proveedor = p_id_proveedor;
  if not found then insert into cuentas_proveedor (id_proveedor, saldo_deuda) values (p_id_proveedor, v_total); end if;

  insert into auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('COMPRAS', 'INGRESO_COMPRA', 'Compra '||p_tipo||' '||p_numero||' — Proveedor '||p_id_proveedor||' — Total $'||v_total, v_user);
  return v_id;
end $$;
revoke all on function public.registrar_compra(integer,text,text,date,jsonb,numeric,numeric) from public, anon;
grant execute on function public.registrar_compra(integer,text,text,date,jsonb,numeric,numeric) to authenticated;
