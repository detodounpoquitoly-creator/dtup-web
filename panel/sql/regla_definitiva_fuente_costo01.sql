-- Regla definitiva Comparación de costos (Ly 23/12 17:26 + opción 1 17:29). Procedimiento: /channel_private/procedimiento-comparacion-costos.md
create or replace function public.panel_costo_web_c01(p_prod integer) returns numeric
 language sql stable security definer set search_path to '' as $f$
  -- Costo-01 de la Web/Lista según el Tipo de costo fijo del proveedor (ficha). Ly 23/12 17:26 y 17:29 (opción 1).
  -- Web: se quitan los impuestos que la ficha dice que trae (Balros: Web ÷ 1,21). Lista: además se quita el descuento habitual del producto.
  select case when w.precio_web is null then null else round(w.precio_web
    / (1 + case when coalesce(case coalesce(w.fuente,'web') when 'lista' then f.lista_iva_con else f.web_iva_con end, w.iva_incluido, true)
                then coalesce(p.iva_pct, case when p.tiene_iva then 21 else 0 end)/100 else 0 end
         + case when coalesce(case coalesce(w.fuente,'web') when 'lista' then f.lista_piibb_con else f.web_piibb_con end, false) then coalesce(p.percepcion_pct,0)/100 else 0 end
         + case when coalesce(case coalesce(w.fuente,'web') when 'lista' then f.lista_piva_con else f.web_piva_con end, false) then coalesce(p.retencion_pct,0)/100 else 0 end)
    / case when coalesce(w.fuente,'web') = 'lista'
           then nullif((1 - coalesce(p.descuento_pct,0)/100 - coalesce(p.descuento_02_pct,0)/100) * (1 - coalesce(p.descuento_03_pct,0)/100), 0) else 1 end, 2) end
  from public.panel_costo_web w join public.productos p on p.id_producto = w.id_producto
  left join public.panel_proveedor_ficha f on f.id_proveedor = p.id_proveedor
  where w.id_producto = p_prod
$f$;
revoke all on function public.panel_costo_web_c01(integer) from public, anon, authenticated;

do $mig$
declare d text; o text; r text[]; i int;
begin
  d := pg_get_functiondef('public.panel_costo_comparacion(integer)'::regprocedure);
  r := array[
$a$cw.codigo_web wcod, cw.nombre_web wnom, cw.nota wnota
    from$a$,
$b$cw.codigo_web wcod, cw.nombre_web wnom, cw.nota wnota,
      (select k.fuente from public.panel_costo_decision k where k.id_producto = p.id_producto and k.accion = 'aplicar' and k.costo_base_nuevo is not null
         and abs(k.costo_base_nuevo - coalesce(p.costo_base,0)) <= 0.01 order by k.at desc limit 1) fa_fuente
    from$b$,
$a$case when b.wp is null then null when b.padre is not null or not b.wiva then round(b.wp, 2) else round(b.wp / (1 + b.iva_rec/100), 2) end wc01$a$,
$b$case when b.wp is null then null when b.padre is not null then round(b.wp, 2) else public.panel_costo_web_c01(b.id_producto) end wc01$b$,
$a$case when x.fin is null or x.neto is null then null when round(x.fin,2) > round(x.neto,2) then 'Mayor' when round(x.fin,2) < round(x.neto,2) then 'Menor' else 'Igual' end res_ing,
      case when x.wfin is null then null when abs(x.wfin - coalesce(x.neto,0)) < 1 then 'Igual' when x.wfin > coalesce(x.neto,0) then 'Mayor' else 'Menor' end res_web$a$,
$b$case when x.fin is null then null
        when x.padre is not null then case when x.neto is null then null when round(x.fin,2) > round(x.neto,2) then 'Mayor' when round(x.fin,2) < round(x.neto,2) then 'Menor' else 'Igual' end
        when coalesce(x.cb,0) = 0 then 'Mayor' when abs(x.c01 - x.cb) <= 1 then 'Igual' when x.c01 > x.cb then 'Mayor' else 'Menor' end res_ing,
      case when x.wfin is null then null
        when x.padre is not null then case when abs(x.wfin - coalesce(x.neto,0)) < 1 then 'Igual' when x.wfin > coalesce(x.neto,0) then 'Mayor' else 'Menor' end
        when coalesce(x.cb,0) = 0 then 'Mayor' when abs(x.wc01 - x.cb) <= 1 then 'Igual' when x.wc01 > x.cb then 'Mayor' else 'Menor' end res_web$b$,
$a$(z.nuevo = 'web' and z.padre is null and z.wc01 is not null and z.c01 is not null and abs(z.wc01 - z.c01) <= 1) cm$a$,
$b$(z.nuevo <> 'neto' and z.padre is null and coalesce(z.cb,0) > 0 and z.neto is not null and z.sfin is not null and abs(z.neto - z.sfin) > 1
        and case z.nuevo when 'ingreso' then z.res_ing when 'web' then z.res_web end = 'Igual') cm,
      case when z.padre is not null or coalesce(z.cb,0) = 0 then null
        else coalesce(z.fa_fuente, case when z.c01 is not null and abs(z.c01 - z.cb) <= 1 then 'ingreso' when z.wc01 is not null and abs(z.wc01 - z.cb) <= 1 then 'web' end) end activa,
      (z.padre is null and coalesce(z.cb,0) > 0 and z.fa_fuente is not null) activa_g$b$,
$a$case when cm then neto is not null and abs(neto - fin) > 1 and not dej_ing else nuevo <> 'neto' and res_nuevo in ('Mayor','Menor') and not dejado end revx,
      case when cm then neto is not null and abs(neto - fin) > 1 and dej_ing else nuevo <> 'neto' and res_nuevo in ('Mayor','Menor') and dejado end dejx$a$,
$b$nuevo <> 'neto' and (res_nuevo in ('Mayor','Menor') or cm) and not dejado revx,
      nuevo <> 'neto' and (res_nuevo in ('Mayor','Menor') or cm) and dejado dejx$b$,
$a$'igual', count(*) filter (where nuevo <> 'neto' and res_nuevo = 'Igual'),$a$,
$b$'igual', count(*) filter (where nuevo <> 'neto' and res_nuevo = 'Igual' and not cm),
    'activa_web', count(*) filter (where activa = 'web'), 'activa_ingreso', count(*) filter (where activa = 'ingreso'),
    'activa_ninguna', count(*) filter (where activa is null and padre is null),$b$,
$a$'rev', revx, 'cm', cm, 'dej_ing', dej_ing,$a$,
$b$'rev', revx, 'cm', cm, 'dej_ing', dej_ing, 'activa', activa, 'activa_g', activa_g, 'cb', cb,$b$,
$a$round(round(round(c01 * (1 - d1/100 - d2/100), 2) * (1 - d3/100), 2) * (1 + iva_rec/100 + pperc/100), 2)$a$,
$b$round(round(round(c01 * (1 - pd1/100 - pd2/100), 2) * (1 - pd3/100), 2) * (1 + iva_rec/100 + pperc/100), 2)$b$];
  for i in 1..array_length(r,1)/2 loop o := d; d := replace(d, r[2*i-1], r[2*i]); if d = o then raise exception 'comparacion: reemplazo % no encontrado', i; end if; end loop;
  execute d;

  d := pg_get_functiondef('public.panel_costo_ingreso_decidir(integer,integer,text)'::regprocedure);
  r := array[
$a$update public.productos set costo_base = v_c01, descuento_pct = v_d1, descuento_02_pct = v_d2, descuento_03_pct = v_d3, fecha_actualizacion = now()$a$,
$b$update public.productos set costo_base = v_c01, fecha_actualizacion = now()$b$,
$a$'descuentos',case when p_accion='aplicar' then jsonb_build_object('d1',v_d1,'d2',v_d2,'d3',v_d3) end$a$,
$b$'descuentos','sin cambio: el descuento del comprobante es solo referencia (regla Ly 23/12)','descuento_comprobante',jsonb_build_object('d1',v_d1,'d2',v_d2,'d3',v_d3)$b$];
  for i in 1..array_length(r,1)/2 loop o := d; d := replace(d, r[2*i-1], r[2*i]); if d = o then raise exception 'ingreso: reemplazo % no encontrado', i; end if; end loop;
  execute d;

  d := pg_get_functiondef('public.panel_costo_web_decidir(integer,text)'::regprocedure);
  r := array[
$a$v_c01 := case when coalesce(w.iva_incluido, true) then round(w.precio_web / (1 + v_iva/100), 2) else round(w.precio_web, 2) end;$a$,
$b$v_c01 := public.panel_costo_web_c01(p_prod);
  if coalesce(v_c01,0) <= 0 then raise exception 'No se pudo sacar el Costo-01 de la web o lista.'; end if;$b$];
  for i in 1..array_length(r,1)/2 loop o := d; d := replace(d, r[2*i-1], r[2*i]); if d = o then raise exception 'web: reemplazo % no encontrado', i; end if; end loop;
  execute d;
end $mig$;
