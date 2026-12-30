-- Ly 30/12 (dibujo VitalCrops): los % de impuestos de la ficha (IVA, PIIBB, PIVA) son los que usa el renglón Lista/Web de la Comparación de costos; el Ingreso queda como el papel. Al aplicar Lista/Web (botón + cartel) el producto toma esos %.
do $mig$
declare d text; e text; a text[][] := array[
 array['coalesce(p.retencion_pct,0) prt, p.costo_base cb,', 'coalesce(p.retencion_pct,0) prt, coalesce(case when coalesce(cw.fuente,''web'') = ''lista'' then ff.lista_iva_pct else ff.web_iva_pct end, coalesce(p.iva_pct, case when p.tiene_iva then 21 else 0 end)) wivap, coalesce(case when coalesce(cw.fuente,''web'') = ''lista'' then ff.lista_piibb_pct else ff.web_piibb_pct end, coalesce(p.percepcion_pct,0)) wpip, coalesce(case when coalesce(cw.fuente,''web'') = ''lista'' then ff.lista_piva_pct else ff.web_piva_pct end, coalesce(p.retencion_pct,0)) wpvp, p.costo_base cb,'],
 array['left join public.panel_costo_web cw on cw.id_producto = p.id_producto', 'left join public.panel_costo_web cw on cw.id_producto = p.id_producto left join public.panel_proveedor_ficha ff on ff.id_proveedor = p.id_proveedor'],
 array['round(u.wc03 * u.iva_rec/100, 2) wivas, round(u.wc03 * u.ppc/100, 2) wpis, round(u.wc03 * u.prt/100, 2) wpvs', 'round(u.wc03 * u.wivap/100, 2) wivas, round(u.wc03 * u.wpip/100, 2) wpis, round(u.wc03 * u.wpvp/100, 2) wpvs'],
 array['else round(w.wc03 * (1 + w.iva_rec/100 + w.pperc/100), 2) end wfin', 'else round(w.wc03 * (1 + w.wivap/100 + w.wpip/100 + w.wpvp/100), 2) end wfin'],
 array['''ivap'', iva_rec, ''ivas'', wivas, ''piibbp'', ppc, ''piibbs'', wpis, ''pivap'', prt, ''pivas'', wpvs, ''fin'', wfin', '''ivap'', wivap, ''ivas'', wivas, ''piibbp'', wpip, ''piibbs'', wpis, ''pivap'', wpvp, ''pivas'', wpvs, ''fin'', wfin'],
 array[' lid from r),', ' lid, (padre is null and wfin is not null and coalesce(cb,0) > 0 and wc01 is not null and abs(wc01 - cb) <= 1 and neto is not null and abs(neto - wfin) > 1 and (wivap <> iva_rec or wpip <> ppc or wpvp <> prt)) impx from r),'],
 array['or (lid and not activa_g) revx,', 'or (lid and not activa_g) or (impx and not dej_web) revx,'],
 array['or (mfi and dej_ing) dejx', 'or (mfi and dej_ing) or (impx and dej_web) dejx'],
 array['''lista_distinto'', count(*) filter (where lid and revx),', '''lista_distinto'', count(*) filter (where lid and revx), ''imp_distinto'', count(*) filter (where impx and revx),'],
 array['''lid'', lid, ''cb'', cb,', '''lid'', lid, ''imp'', impx, ''cb'', cb,']];
 b text[][] := array[
 array['v_nuevo numeric;'||chr(10)||'begin', 'v_nuevo numeric; v_fiva numeric; v_fpi numeric; v_fpv numeric;'||chr(10)||'begin'],
 array['v_c01 := public.panel_costo_web_c01(p_prod);', 'v_c01 := public.panel_costo_web_c01(p_prod);'||chr(10)||'  select case when coalesce(w.fuente,''web'') = ''lista'' then ff.lista_iva_pct else ff.web_iva_pct end, case when coalesce(w.fuente,''web'') = ''lista'' then ff.lista_piibb_pct else ff.web_piibb_pct end, case when coalesce(w.fuente,''web'') = ''lista'' then ff.lista_piva_pct else ff.web_piva_pct end into v_fiva, v_fpi, v_fpv from public.panel_proveedor_ficha ff where ff.id_proveedor = v_prov;'],
 array['update public.productos set costo_base = v_c01, fecha_actualizacion = now(),', 'update public.productos set costo_base = v_c01, iva_pct = coalesce(v_fiva, iva_pct), percepcion_pct = coalesce(v_fpi, percepcion_pct), retencion_pct = coalesce(v_fpv, retencion_pct), fecha_actualizacion = now(),']];
 i int;
begin
 d := pg_get_functiondef('public.panel_costo_comparacion(integer)'::regprocedure);
 for i in 1..array_length(a,1) loop
  if (length(d) - length(replace(d, a[i][1], ''))) / length(a[i][1]) <> 1 then raise exception 'ancla comparacion % no aparece una vez', i; end if;
  d := replace(d, a[i][1], a[i][2]);
 end loop;
 execute d;
 e := pg_get_functiondef('public.panel_costo_web_decidir(integer,text)'::regprocedure);
 for i in 1..array_length(b,1) loop
  if (length(e) - length(replace(e, b[i][1], ''))) / length(b[i][1]) <> 1 then raise exception 'ancla decidir % no aparece una vez', i; end if;
  e := replace(e, b[i][1], b[i][2]);
 end loop;
 execute e;
end $mig$;
