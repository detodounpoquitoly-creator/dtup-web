-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261030222716 ('cargar_comprobante_json_impacto_cc'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

-- Actualiza cargar_comprobante_json para que al registrar una factura con éxito
-- también inserte DEBITO en movimientos_cuenta_proveedor y actualice cuentas_proveedor.
CREATE OR REPLACE FUNCTION public.cargar_comprobante_json(
  p_file    text,
  p_nombre  text,
  x         jsonb,
  p_usuario text DEFAULT 'carga-claude'
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_prev text; v_tipo_doc text; v_num text; v_fecha date; v_cuit text; v_rs text;
  v_prov bigint; v_tipo text; v_dup bigint; v_comp bigint; v_sub numeric; v_suma numeric; v_cuadra boolean;
  v_items int := 0; v_sin int := 0; it jsonb; v_idprod bigint; m text[];
  -- CC
  v_total_cc   numeric;
  v_saldo_prev numeric;
  v_saldo_cc   numeric;
BEGIN
  SELECT estado INTO v_prev FROM archivos_procesados WHERE id_archivo_drive = p_file;
  IF v_prev IS NOT NULL AND v_prev NOT IN ('pendiente','revision') THEN
    RETURN jsonb_build_object('estado','ya_registrado','detalle',v_prev);
  END IF;

  v_tipo_doc := coalesce(x->>'tipo_documento','otro');
  IF v_tipo_doc NOT IN ('factura','pago','remito','no_valido','otro') THEN v_tipo_doc := 'otro'; END IF;
  m := regexp_match(coalesce(x->>'numero',''), '(\d{1,5})\D+(\d{1,8})');
  v_num  := CASE WHEN m IS NULL THEN nullif(x->>'numero','') ELSE lpad(m[1],4,'0')||'-'||lpad(m[2],8,'0') END;
  v_fecha := CASE WHEN coalesce(x->>'fecha','') ~ '^\d{4}-\d{2}-\d{2}$' THEN (x->>'fecha')::date END;
  v_cuit := regexp_replace(coalesce(x#>>'{proveedor,cuit}',''), '\D', '', 'g');
  v_rs   := nullif(x#>>'{proveedor,razon_social}','');

  IF v_tipo_doc <> 'factura' OR v_num IS NULL OR v_fecha IS NULL OR (v_rs IS NULL AND v_cuit = '') THEN
    INSERT INTO archivos_procesados(id_archivo_drive,nombre,tipo_documento,numero_comprobante,fecha_documento,estado)
    VALUES (p_file,p_nombre,v_tipo_doc,v_num,v_fecha,'revision')
    ON CONFLICT (id_archivo_drive) DO UPDATE SET nombre=EXCLUDED.nombre,tipo_documento=EXCLUDED.tipo_documento,
      numero_comprobante=EXCLUDED.numero_comprobante,fecha_documento=EXCLUDED.fecha_documento,estado='revision';
    RETURN jsonb_build_object('estado','revision');
  END IF;

  IF v_cuit <> '' THEN
    SELECT id_proveedor INTO v_prov FROM proveedores WHERE regexp_replace(coalesce(cuit,''),'\D','','g') = v_cuit LIMIT 1;
  END IF;
  IF v_prov IS NULL AND v_rs IS NOT NULL THEN
    SELECT id_proveedor INTO v_prov FROM proveedores WHERE razon_social ILIKE v_rs LIMIT 1;
  END IF;
  IF v_prov IS NULL THEN
    INSERT INTO proveedores(razon_social,cuit,estado)
    VALUES (coalesce(v_rs,'CUIT '||v_cuit),
            CASE WHEN length(v_cuit)=11 THEN substr(v_cuit,1,2)||'-'||substr(v_cuit,3,8)||'-'||substr(v_cuit,11) END,'ACTIVO')
    RETURNING id_proveedor INTO v_prov;
  END IF;

  v_tipo := upper(coalesce(x->>'tipo_comprobante','OTRO'));
  SELECT id_comprobante INTO v_dup FROM comprobantes_compra
   WHERE id_proveedor=v_prov AND tipo_comprobante=v_tipo AND numero_comprobante=v_num LIMIT 1;
  IF v_dup IS NOT NULL THEN
    INSERT INTO archivos_procesados(id_archivo_drive,nombre,tipo_documento,numero_comprobante,fecha_documento,estado,id_proveedor,id_comprobante)
    VALUES (p_file,p_nombre,v_tipo_doc,v_num,v_fecha,'revision',v_prov,v_dup)
    ON CONFLICT (id_archivo_drive) DO UPDATE SET estado='revision',id_proveedor=v_prov,id_comprobante=v_dup;
    RETURN jsonb_build_object('estado','duplicado','id_comprobante',v_dup);
  END IF;

  v_sub := nullif(x->>'subtotal','')::numeric;
  INSERT INTO comprobantes_compra(id_proveedor,tipo_comprobante,numero_comprobante,fecha_comprobante,subtotal,total_iva,
    total_percepciones,total_comprobante,estado,usuario_responsable)
  VALUES (v_prov,v_tipo,v_num,v_fecha,v_sub,nullif(x->>'iva','')::numeric,nullif(x->>'percepciones','')::numeric,
    nullif(x->>'total','')::numeric,'CARGADO',p_usuario)
  RETURNING id_comprobante INTO v_comp;

  FOR it IN SELECT * FROM jsonb_array_elements(coalesce(x->'items','[]'::jsonb)) LOOP
    CONTINUE WHEN coalesce(it->>'descripcion','') = '';
    v_idprod := null;
    SELECT id_producto INTO v_idprod FROM alias_producto_proveedor
     WHERE id_proveedor=v_prov AND lower(regexp_replace(trim(descripcion_original),'\s+',' ','g')) = lower(regexp_replace(trim(it->>'descripcion'),'\s+',' ','g')) LIMIT 1;
    INSERT INTO items_compra(id_comprobante,id_producto,codigo_proveedor,descripcion_original,cantidad,precio_unitario,
      descuento_pct,importe_total,estado_coincidencia)
    VALUES (v_comp,v_idprod,nullif(it->>'codigo',''),it->>'descripcion',coalesce(nullif(it->>'cantidad','')::numeric,0),
      coalesce(nullif(it->>'precio_unitario','')::numeric,0),nullif(it->>'descuento_pct','')::numeric,
      coalesce(nullif(it->>'importe','')::numeric,0),CASE WHEN v_idprod IS NULL THEN 'SIN_COINCIDENCIA' ELSE 'COINCIDE' END);
    v_items := v_items + 1;
    IF v_idprod IS NULL THEN v_sin := v_sin + 1; END IF;
  END LOOP;

  SELECT coalesce(sum(importe_total),0) INTO v_suma FROM items_compra WHERE id_comprobante=v_comp;
  v_cuadra := coalesce(v_sub,0) > 0 AND abs(v_suma - v_sub)/v_sub <= 0.03;
  IF NOT v_cuadra THEN UPDATE comprobantes_compra SET estado='REVISAR' WHERE id_comprobante=v_comp; END IF;

  INSERT INTO archivos_procesados(id_archivo_drive,nombre,tipo_documento,numero_comprobante,fecha_documento,estado,id_proveedor,id_comprobante)
  VALUES (p_file,p_nombre,v_tipo_doc,v_num,v_fecha,'procesado',v_prov,v_comp)
  ON CONFLICT (id_archivo_drive) DO UPDATE SET nombre=EXCLUDED.nombre,tipo_documento=EXCLUDED.tipo_documento,
    numero_comprobante=EXCLUDED.numero_comprobante,fecha_documento=EXCLUDED.fecha_documento,estado='procesado',
    id_proveedor=v_prov,id_comprobante=v_comp;

  -- ── IMPACTO EN CUENTA CORRIENTE ──────────────────────────────────────────
  -- Solo facturas con total válido; verificar que no haya DEBITO ya registrado
  -- (guard para idempotencia si la función se llama dos veces por error).
  v_total_cc := nullif(x->>'total','')::numeric;
  IF v_total_cc IS NOT NULL AND v_total_cc > 0 THEN
    IF NOT EXISTS (
      SELECT 1 FROM movimientos_cuenta_proveedor
       WHERE id_proveedor = v_prov AND referencia_id = v_num AND tipo = 'DEBITO'
    ) THEN
      SELECT coalesce(
        (SELECT saldo_resultante FROM movimientos_cuenta_proveedor
          WHERE id_proveedor = v_prov
          ORDER BY fecha_registro DESC, id_movimiento_cc DESC LIMIT 1), 0
      ) INTO v_saldo_prev;

      v_saldo_cc := v_saldo_prev + v_total_cc;

      INSERT INTO movimientos_cuenta_proveedor
        (id_proveedor, tipo, concepto, referencia_id, importe, saldo_resultante,
         usuario_responsable, fecha_operacion, fecha_registro)
      VALUES
        (v_prov, 'DEBITO', 'Factura ' || v_num, v_num, v_total_cc, v_saldo_cc,
         p_usuario, v_fecha, now());

      INSERT INTO cuentas_proveedor (id_proveedor, saldo_deuda, fecha_actualizacion)
      VALUES (v_prov, v_saldo_cc, now())
      ON CONFLICT (id_proveedor) DO UPDATE
        SET saldo_deuda = v_saldo_cc, fecha_actualizacion = now();

      UPDATE comprobantes_compra
         SET cta_cte_aplicada_at = now()
       WHERE id_comprobante = v_comp;
    END IF;
  END IF;
  -- ── FIN IMPACTO CC ───────────────────────────────────────────────────────

  RETURN jsonb_build_object('estado','procesado','id_comprobante',v_comp,'id_proveedor',v_prov,
    'items',v_items,'cuadra',v_cuadra,'sin_coincidencia',v_sin);
END
$$;
