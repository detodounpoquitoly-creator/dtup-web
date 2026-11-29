-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261011065748 ('cargador_tolerancia_y_lote'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create or replace function public.cargar_comprobante_compra(p jsonb)
returns integer
language plpgsql
as $$
declare
  v_comp integer;
  v_item jsonb;
  v_prod integer;
  v_costo_ant numeric;
  v_saldo numeric;
  v_sum numeric := 0;
  v_prov integer := (p->>'id_proveedor')::integer;
  v_num text := p->>'numero';
  v_tipo text := coalesce(p->>'tipo_comprobante', 'FACTURA');
  v_usuario text := coalesce(p->>'usuario', 'Ly');
  v_fecha date := (p->>'fecha')::date;
  v_total numeric := (p->>'total')::numeric;
  v_subtotal numeric := (p->>'subtotal')::numeric;
  v_iva numeric := coalesce((p->>'iva')::numeric, 0);
  v_perc numeric := coalesce((p->>'percepciones')::numeric, 0);
  v_precio numeric;
  v_tol numeric := greatest(1, v_total * 0.001);
begin
  if exists (select 1 from comprobantes_compra where id_proveedor = v_prov and tipo_comprobante = v_tipo and numero_comprobante = v_num) then
    raise exception 'DUPLICADO: el comprobante % ya fue cargado', v_num;
  end if;
  if abs(v_subtotal + v_iva + v_perc - v_total) > v_tol then
    raise exception 'TOTAL NO CUADRA: subtotal+iva+percepciones=% vs total=%', v_subtotal + v_iva + v_perc, v_total;
  end if;
  for v_item in select * from jsonb_array_elements(p->'items') loop
    if (v_item->>'id_producto') is null then
      raise exception 'ITEM SIN PRODUCTO: %', v_item->>'descripcion_original';
    end if;
    v_sum := v_sum + (v_item->>'importe_total')::numeric;
  end loop;
  if abs(v_sum - v_subtotal) > v_tol then
    raise exception 'ITEMS NO SUMAN EL SUBTOTAL: items=% subtotal=%', v_sum, v_subtotal;
  end if;

  insert into comprobantes_compra (id_proveedor, tipo_comprobante, numero_comprobante, fecha_comprobante, subtotal, total_iva, total_percepciones, total_comprobante, estado, usuario_responsable)
  values (v_prov, v_tipo, v_num, v_fecha, v_subtotal, v_iva, v_perc, v_total, 'CARGADO', v_usuario)
  returning id_comprobante into v_comp;

  for v_item in select * from jsonb_array_elements(p->'items') loop
    v_prod := (v_item->>'id_producto')::integer;
    v_precio := (v_item->>'precio_unitario')::numeric;

    insert into items_compra (id_comprobante, id_producto, codigo_proveedor, descripcion_original, cantidad, precio_unitario, descuento_pct, importe_total, estado_coincidencia)
    values (v_comp, v_prod, v_item->>'codigo_proveedor', v_item->>'descripcion_original', (v_item->>'cantidad')::numeric, v_precio, coalesce((v_item->>'descuento_pct')::numeric, 0), (v_item->>'importe_total')::numeric, 'MANUAL');

    update productos set stock_actual = stock_actual + (v_item->>'cantidad')::numeric, fecha_actualizacion = now(), usuario_actualizacion = v_usuario
    where id_producto = v_prod;

    select costo_unitario into v_costo_ant from precios where id_producto = v_prod;
    if not found then
      insert into precios (id_producto, costo_unitario, fecha_actualizacion) values (v_prod, v_precio, now());
      v_costo_ant := 0;
    else
      update precios set costo_unitario = v_precio, fecha_actualizacion = now() where id_producto = v_prod;
    end if;
    if v_costo_ant <> v_precio then
      insert into historial_costos (id_producto, costo_anterior, costo_nuevo, origen_cambio, usuario_responsable)
      values (v_prod, v_costo_ant, v_precio, 'COMPRA ' || v_num, v_usuario);
    end if;

    insert into alias_producto_proveedor (id_proveedor, descripcion_original, id_producto, usuario_responsable)
    values (v_prov, v_item->>'descripcion_original', v_prod, v_usuario)
    on conflict (id_proveedor, descripcion_original) do nothing;
  end loop;

  select coalesce((select saldo_resultante from movimientos_cuenta_proveedor where id_proveedor = v_prov order by fecha_registro desc, id_movimiento_cc desc limit 1), 0) into v_saldo;
  insert into movimientos_cuenta_proveedor (id_proveedor, tipo, concepto, referencia_id, importe, saldo_resultante, usuario_responsable, fecha_operacion, fecha_registro)
  values (v_prov, 'DEBITO', 'Factura ' || v_num, v_num, v_total, v_saldo + v_total, v_usuario, v_fecha, now());

  insert into archivos_procesados (id_archivo_drive, nombre, tipo_documento, numero_comprobante, fecha_documento, estado, id_proveedor, id_comprobante)
  values (p->>'archivo_drive_id', p->>'archivo_nombre', 'factura', v_num, v_fecha, 'procesado', v_prov, v_comp)
  on conflict (id_archivo_drive) do update set estado = 'procesado', id_comprobante = excluded.id_comprobante, id_proveedor = excluded.id_proveedor, numero_comprobante = excluded.numero_comprobante;

  return v_comp;
end;
$$;

create or replace function public.cargar_lote_comprobantes(p jsonb)
returns jsonb
language plpgsql
as $$
declare
  el jsonb;
  v_id integer;
  r jsonb := '[]'::jsonb;
begin
  for el in select * from jsonb_array_elements(p) loop
    begin
      v_id := public.cargar_comprobante_compra(el);
      r := r || jsonb_build_object('numero', el->>'numero', 'estado', 'CARGADO', 'id_comprobante', v_id);
    exception when others then
      r := r || jsonb_build_object('numero', el->>'numero', 'estado', 'ERROR', 'detalle', sqlerrm);
    end;
  end loop;
  return r;
end;
$$;
