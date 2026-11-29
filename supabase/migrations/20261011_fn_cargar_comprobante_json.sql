-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261011175022 ('fn_cargar_comprobante_json'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create or replace function public.cargar_comprobante_json(p_file text, p_nombre text, x jsonb, p_usuario text default 'carga-claude')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_prev text; v_tipo_doc text; v_num text; v_fecha date; v_cuit text; v_rs text;
  v_prov bigint; v_tipo text; v_dup bigint; v_comp bigint; v_sub numeric; v_suma numeric; v_cuadra boolean;
  v_items int := 0; v_sin int := 0; it jsonb; v_idprod bigint; m text[];
begin
  select estado into v_prev from archivos_procesados where id_archivo_drive = p_file;
  if v_prev is not null and v_prev not in ('pendiente','revision') then
    return jsonb_build_object('estado','ya_registrado','detalle',v_prev);
  end if;

  v_tipo_doc := coalesce(x->>'tipo_documento','otro');
  if v_tipo_doc not in ('factura','pago','remito','no_valido','otro') then v_tipo_doc := 'otro'; end if;
  m := regexp_match(coalesce(x->>'numero',''), '(\d{1,5})\D+(\d{1,8})');
  v_num := case when m is null then nullif(x->>'numero','') else lpad(m[1],4,'0')||'-'||lpad(m[2],8,'0') end;
  v_fecha := case when coalesce(x->>'fecha','') ~ '^\d{4}-\d{2}-\d{2}$' then (x->>'fecha')::date end;
  v_cuit := regexp_replace(coalesce(x#>>'{proveedor,cuit}',''), '\D', '', 'g');
  v_rs := nullif(x#>>'{proveedor,razon_social}','');

  if v_tipo_doc <> 'factura' or v_num is null or v_fecha is null or (v_rs is null and v_cuit = '') then
    insert into archivos_procesados(id_archivo_drive,nombre,tipo_documento,numero_comprobante,fecha_documento,estado)
    values (p_file,p_nombre,v_tipo_doc,v_num,v_fecha,'revision')
    on conflict (id_archivo_drive) do update set nombre=excluded.nombre,tipo_documento=excluded.tipo_documento,
      numero_comprobante=excluded.numero_comprobante,fecha_documento=excluded.fecha_documento,estado='revision';
    return jsonb_build_object('estado','revision');
  end if;

  if v_cuit <> '' then
    select id_proveedor into v_prov from proveedores where regexp_replace(coalesce(cuit,''),'\D','','g') = v_cuit limit 1;
  end if;
  if v_prov is null and v_rs is not null then
    select id_proveedor into v_prov from proveedores where razon_social ilike v_rs limit 1;
  end if;
  if v_prov is null then
    insert into proveedores(razon_social,cuit,estado)
    values (coalesce(v_rs,'CUIT '||v_cuit),
            case when length(v_cuit)=11 then substr(v_cuit,1,2)||'-'||substr(v_cuit,3,8)||'-'||substr(v_cuit,11) end,'ACTIVO')
    returning id_proveedor into v_prov;
  end if;

  v_tipo := upper(coalesce(x->>'tipo_comprobante','OTRO'));
  select id_comprobante into v_dup from comprobantes_compra
   where id_proveedor=v_prov and tipo_comprobante=v_tipo and numero_comprobante=v_num limit 1;
  if v_dup is not null then
    insert into archivos_procesados(id_archivo_drive,nombre,tipo_documento,numero_comprobante,fecha_documento,estado,id_proveedor,id_comprobante)
    values (p_file,p_nombre,v_tipo_doc,v_num,v_fecha,'revision',v_prov,v_dup)
    on conflict (id_archivo_drive) do update set estado='revision',id_proveedor=v_prov,id_comprobante=v_dup;
    return jsonb_build_object('estado','duplicado','id_comprobante',v_dup);
  end if;

  v_sub := nullif(x->>'subtotal','')::numeric;
  insert into comprobantes_compra(id_proveedor,tipo_comprobante,numero_comprobante,fecha_comprobante,subtotal,total_iva,
    total_percepciones,total_comprobante,estado,usuario_responsable)
  values (v_prov,v_tipo,v_num,v_fecha,v_sub,nullif(x->>'iva','')::numeric,nullif(x->>'percepciones','')::numeric,
    nullif(x->>'total','')::numeric,'CARGADO',p_usuario)
  returning id_comprobante into v_comp;

  for it in select * from jsonb_array_elements(coalesce(x->'items','[]'::jsonb)) loop
    continue when coalesce(it->>'descripcion','') = '';
    v_idprod := null;
    select id_producto into v_idprod from alias_producto_proveedor
     where id_proveedor=v_prov and lower(regexp_replace(trim(descripcion_original),'\s+',' ','g')) = lower(regexp_replace(trim(it->>'descripcion'),'\s+',' ','g')) limit 1;
    insert into items_compra(id_comprobante,id_producto,codigo_proveedor,descripcion_original,cantidad,precio_unitario,
      descuento_pct,importe_total,estado_coincidencia)
    values (v_comp,v_idprod,nullif(it->>'codigo',''),it->>'descripcion',coalesce(nullif(it->>'cantidad','')::numeric,0),
      coalesce(nullif(it->>'precio_unitario','')::numeric,0),nullif(it->>'descuento_pct','')::numeric,
      coalesce(nullif(it->>'importe','')::numeric,0),case when v_idprod is null then 'SIN_COINCIDENCIA' else 'COINCIDE' end);
    v_items := v_items + 1;
    if v_idprod is null then v_sin := v_sin + 1; end if;
  end loop;

  select coalesce(sum(importe_total),0) into v_suma from items_compra where id_comprobante=v_comp;
  v_cuadra := coalesce(v_sub,0) > 0 and abs(v_suma - v_sub)/v_sub <= 0.03;
  if not v_cuadra then update comprobantes_compra set estado='REVISAR' where id_comprobante=v_comp; end if;

  insert into archivos_procesados(id_archivo_drive,nombre,tipo_documento,numero_comprobante,fecha_documento,estado,id_proveedor,id_comprobante)
  values (p_file,p_nombre,v_tipo_doc,v_num,v_fecha,'procesado',v_prov,v_comp)
  on conflict (id_archivo_drive) do update set nombre=excluded.nombre,tipo_documento=excluded.tipo_documento,
    numero_comprobante=excluded.numero_comprobante,fecha_documento=excluded.fecha_documento,estado='procesado',
    id_proveedor=v_prov,id_comprobante=v_comp;

  return jsonb_build_object('estado','procesado','id_comprobante',v_comp,'id_proveedor',v_prov,'items',v_items,'cuadra',v_cuadra,'sin_coincidencia',v_sin);
end $$;
revoke all on function public.cargar_comprobante_json(text,text,jsonb,text) from public, anon, authenticated;
