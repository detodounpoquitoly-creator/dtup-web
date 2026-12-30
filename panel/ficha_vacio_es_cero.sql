do $do$
declare d text; d2 text; n int;
begin
  d := pg_get_functiondef('public.panel_costo_comparacion(integer)'::regprocedure);
  d2 := d;
  d2 := replace(d2, $q$case when coalesce(cw.fuente,'web') = 'lista' then ff.lista_iva_pct else ff.web_iva_pct end$q$,
    $q$case when coalesce(cw.fuente,'web') = 'lista' then (case when ff.lista_iva_pct is not null or ff.lista_piibb_pct is not null or ff.lista_piva_pct is not null then coalesce(ff.lista_iva_pct,0) end) else (case when ff.web_iva_pct is not null or ff.web_piibb_pct is not null or ff.web_piva_pct is not null then coalesce(ff.web_iva_pct,0) end) end$q$);
  d2 := replace(d2, $q$case when coalesce(cw.fuente,'web') = 'lista' then ff.lista_piibb_pct else ff.web_piibb_pct end$q$,
    $q$case when coalesce(cw.fuente,'web') = 'lista' then (case when ff.lista_iva_pct is not null or ff.lista_piibb_pct is not null or ff.lista_piva_pct is not null then coalesce(ff.lista_piibb_pct,0) end) else (case when ff.web_iva_pct is not null or ff.web_piibb_pct is not null or ff.web_piva_pct is not null then coalesce(ff.web_piibb_pct,0) end) end$q$);
  d2 := replace(d2, $q$case when coalesce(cw.fuente,'web') = 'lista' then ff.lista_piva_pct else ff.web_piva_pct end$q$,
    $q$case when coalesce(cw.fuente,'web') = 'lista' then (case when ff.lista_iva_pct is not null or ff.lista_piibb_pct is not null or ff.lista_piva_pct is not null then coalesce(ff.lista_piva_pct,0) end) else (case when ff.web_iva_pct is not null or ff.web_piibb_pct is not null or ff.web_piva_pct is not null then coalesce(ff.web_piva_pct,0) end) end$q$);
  if (length(d2) - length(d)) <> 3*(length($q$(case when ff.lista_iva_pct is not null or ff.lista_piibb_pct is not null or ff.lista_piva_pct is not null then coalesce(ff.lista_iva_pct,0) end) else (case when ff.web_iva_pct is not null or ff.web_piibb_pct is not null or ff.web_piva_pct is not null then coalesce(ff.web_iva_pct,0) end)$q$) - length($q$ff.lista_iva_pct else ff.web_iva_pct$q$)) then
    raise exception 'comparacion: anclas % ', length(d2)-length(d);
  end if;
  execute d2;
  d := pg_get_functiondef('public.panel_costo_web_decidir(integer,text)'::regprocedure);
  if (length(d) - length(replace(d, 'into v_fiva, v_fpi, v_fpv from public.panel_proveedor_ficha ff where ff.id_proveedor = v_prov;', ''))) <> length('into v_fiva, v_fpi, v_fpv from public.panel_proveedor_ficha ff where ff.id_proveedor = v_prov;') then
    raise exception 'decidir: ancla';
  end if;
  d2 := replace(d, 'into v_fiva, v_fpi, v_fpv from public.panel_proveedor_ficha ff where ff.id_proveedor = v_prov;',
    'into v_fiva, v_fpi, v_fpv from public.panel_proveedor_ficha ff where ff.id_proveedor = v_prov;
  if v_fiva is not null or v_fpi is not null or v_fpv is not null then v_fiva := coalesce(v_fiva,0); v_fpi := coalesce(v_fpi,0); v_fpv := coalesce(v_fpv,0); end if;');
  execute d2;
end $do$;