-- Ly 23/12 15:10: el botón sigue al costo de fecha más nueva entre Neto final, Ingreso y Web (Biscrok: Web 23/12 Mayor → Aumentar).
create or replace function public.panel_costo_comparacion(p_id integer)
 returns jsonb language plpgsql stable security definer set search_path to ''
as $function$
declare v jsonb;
begin
  if not public.panel_puede('proveedores') then raise exception 'sin acceso'; end if;
  with b as (
    select p.id_producto, p.nombre, coalesce(p.iva_pct,21) iva_prod, coalesce(p.iva_pct, case when p.tiene_iva then 21 else 0 end) iva_rec,
      coalesce(p.descuento_pct,0) pd1, coalesce(p.descuento_02_pct,0) pd2, coalesce(p.descuento_03_pct,0) pd3,
      coalesce(p.percepcion_pct,0) + coalesce(p.retencion_pct,0) pperc, coalesce(p.percepcion_pct,0) ppc, coalesce(p.retencion_pct,0) prt, p.costo_base cb, p.id_producto_padre padre,
      pr.costo_unitario neto, (pr.fecha_actualizacion at time zone 'America/Argentina/Buenos_Aires')::date neto_f,
      cw.id_producto is not null wl, cw.precio_web wp, coalesce(cw.iva_incluido, true) wiva, cw.leido_at wat,
      (cw.leido_at at time zone 'America/Argentina/Buenos_Aires')::date wf, cw.codigo_web wcod, cw.nombre_web wnom, cw.nota wnota
    from public.productos p left join public.precios pr using (id_producto) left join public.panel_costo_web cw on cw.id_producto = p.id_producto
    where p.id_proveedor = p_id),
  l as (
    select distinct on (i.id_producto) i.id_producto, i.id_item, c.fecha_comprobante f, c.numero_comprobante comp,
      public.costo_x_renglon(i.cantidad, i.precio_unitario, i.importe_total, i.descuento_pct, i.factor_unidad) c01,
      public.descuento_renglon(i.cantidad, i.precio_unitario, i.importe_total, i.descuento_pct)::numeric d1,
      coalesce(i.descuento_02_pct,0) d2, coalesce(i.descuento_03_pct,0) d3, i.iva_pct,
      case when coalesce(c.subtotal,0) > 0 then round(coalesce(c.perc_iibb,0) / c.subtotal * 100, 2) else 0 end piibbp,
      case when coalesce(c.subtotal,0) > 0 then round(coalesce(c.perc_iva,0) / c.subtotal * 100, 2) else 0 end pivap
    from public.items_compra i join public.comprobantes_compra c using (id_comprobante) join b using (id_producto)
    where c.estado = 'APROBADO' and i.cantidad > 0 and i.importe_total > 0 and c.tipo_comprobante not ilike 'NOTA_%' and i.importe_total / i.cantidad >= 5
    order by i.id_producto, c.fecha_comprobante desc, i.id_item desc),
  t as (
    select b.*, l.id_item, l.f, l.comp, l.c01, l.d1, l.d2, l.d3, coalesce(l.iva_pct, b.iva_prod) ivap, l.piibbp, l.pivap,
      exists (select 1 from public.panel_costo_decision k where k.id_item = l.id_item and k.accion = 'dejar') dej_ing,
      exists (select 1 from public.panel_costo_decision k where k.fuente = 'web' and k.id_producto = b.id_producto and k.accion = 'dejar' and k.at >= b.wat) dej_web,
      round(l.c01 * l.d1 / 100, 2) d1s, round(l.c01 * (1 - l.d1/100), 2) c02,
      case when b.wp is null then null when b.wiva then round(b.wp / (1 + b.iva_rec/100), 2) else round(b.wp, 2) end wc01
    from b left join l using (id_producto)),
  u as (select t.*, round(t.c02 * t.d2 / 100, 2) d2s, round(t.c02 * (1 - t.d2/100) * (1 - t.d3/100), 2) c03,
      -- renglón del sistema (Neto final) y de la web: misma cuenta que recalcular_producto, con los descuentos e impuestos del producto
      round(t.cb * t.pd1/100, 2) sd1s, round(t.cb * (1 - t.pd1/100), 2) sc02, round(t.cb * t.pd2/100, 2) sd2s,
      round(round(t.cb * (1 - t.pd1/100 - t.pd2/100), 2) * (1 - t.pd3/100), 2) sc03,
      round(t.wc01 * t.pd1/100, 2) wd1s, round(t.wc01 * (1 - t.pd1/100), 2) wc02, round(t.wc01 * t.pd2/100, 2) wd2s,
      round(round(t.wc01 * (1 - t.pd1/100 - t.pd2/100), 2) * (1 - t.pd3/100), 2) wc03
    from t),
  w as (select u.*, round(u.c03 * u.ivap/100, 2) ivas, round(u.c03 * u.piibbp/100, 2) piibbs, round(u.c03 * u.pivap/100, 2) pivas,
      round(u.sc03 * u.iva_rec/100, 2) sivas, round(u.sc03 * u.ppc/100, 2) spis, round(u.sc03 * u.prt/100, 2) spvs, round(u.sc03 * (1 + u.iva_rec/100 + u.pperc/100), 2) sfin,
      round(u.wc03 * u.iva_rec/100, 2) wivas, round(u.wc03 * u.ppc/100, 2) wpis, round(u.wc03 * u.prt/100, 2) wpvs
    from u),
  x as (select w.*,
      case when w.c01 is null or w.c01 = 0 then null else w.c03 + w.ivas + w.piibbs + w.pivas end fin,
      case when w.wc01 is null then null when w.padre is not null then w.wc01 else round(w.wc03 * (1 + w.iva_rec/100 + w.pperc/100), 2) end wfin
    from w),
  y as (select x.*,
      case when x.fin is null or x.neto is null then null when round(x.fin,2) > round(x.neto,2) then 'Mayor' when round(x.fin,2) < round(x.neto,2) then 'Menor' else 'Igual' end res_ing,
      case when x.wfin is null then null when abs(x.wfin - coalesce(x.neto,0)) < 1 then 'Igual' when x.wfin > coalesce(x.neto,0) then 'Mayor' else 'Menor' end res_web
    from x),
  z as (select y.*,
      -- manda la fecha más nueva; empate: Neto final, después Ingreso
      case
        when y.wfin is not null and (y.neto_f is null or y.wf > y.neto_f) and (y.fin is null or y.wf > y.f) then 'web'
        when y.fin is not null and (y.neto_f is null or y.f > y.neto_f) then 'ingreso'
        else 'neto' end nuevo
    from y),
  r as (select z.*,
      case z.nuevo when 'ingreso' then z.res_ing when 'web' then z.res_web end res_nuevo,
      case z.nuevo when 'ingreso' then z.dej_ing when 'web' then z.dej_web else false end dejado
    from z)
  select jsonb_build_object(
    'total', count(*),
    'sin_neto', count(*) filter (where neto is null),
    'sin_ingreso', count(*) filter (where fin is null),
    'neto_mas_nuevo', count(*) filter (where nuevo = 'neto' and (fin is not null or wfin is not null)),
    'igual', count(*) filter (where nuevo <> 'neto' and res_nuevo = 'Igual'),
    'dejados', count(*) filter (where nuevo <> 'neto' and res_nuevo in ('Mayor','Menor') and dejado),
    'revision', count(*) filter (where nuevo <> 'neto' and res_nuevo in ('Mayor','Menor') and not dejado),
    'manda_web', count(*) filter (where nuevo = 'web'), 'manda_ingreso', count(*) filter (where nuevo = 'ingreso'),
    'web_leidos', count(*) filter (where wl), 'web_igual', count(*) filter (where res_web = 'Igual'), 'web_mayor', count(*) filter (where res_web = 'Mayor'),
    'web_menor', count(*) filter (where res_web = 'Menor'), 'web_nf', count(*) filter (where wl and wfin is null),
    'filas', coalesce(jsonb_agg(jsonb_build_object(
      'id', id_producto, 'n', nombre, 'neto', neto, 'neto_f', neto_f, 'nuevo', nuevo, 'res_nuevo', res_nuevo, 'res_ing', res_ing,
      'rev', nuevo <> 'neto' and res_nuevo in ('Mayor','Menor') and not dejado,
      'dejado', nuevo <> 'neto' and res_nuevo in ('Mayor','Menor') and dejado,
      'sis', case when cb is null or cb = 0 then null else jsonb_build_object('c01', cb, 'd1', pd1, 'd1s', sd1s, 'c02', sc02, 'd2', pd2, 'd2s', sd2s, 'd3', pd3, 'c03', sc03,
              'ivap', iva_rec, 'ivas', sivas, 'piibbp', ppc, 'piibbs', spis, 'pivap', prt, 'pivas', spvs, 'fin', sfin) end,
      'web', case when not wl then null else jsonb_build_object('p', wp, 'f', wf, 'cod', wcod, 'nom', wnom, 'nota', wnota, 'fin', wfin, 'c01', wc01, 'pd1', pd1, 'pd2', pd2,
              'res', case when wfin is null then 'No encontrado' else res_web end,
              'calc', case when wfin is null then null else jsonb_build_object('c01', wc01, 'd1', pd1, 'd1s', wd1s, 'c02', wc02, 'd2', pd2, 'd2s', wd2s, 'd3', pd3, 'c03', wc03,
                'ivap', iva_rec, 'ivas', wivas, 'piibbp', ppc, 'piibbs', wpis, 'pivap', prt, 'pivas', wpvs, 'fin', wfin) end) end,
      'ing', case when fin is null then null else jsonb_build_object('item', id_item, 'f', f, 'comp', comp, 'c01', c01, 'd1', d1, 'd1s', d1s, 'c02', c02, 'd2', d2, 'd2s', d2s, 'd3', d3, 'c03', c03,
              'ivap', ivap, 'ivas', ivas, 'piibbp', piibbp, 'piibbs', piibbs, 'pivap', pivap, 'pivas', pivas, 'fin', fin, 'pd1', pd1, 'pd2', pd2,
              'pred', case when padre is not null then round(c01,2) else round(round(round(c01 * (1 - d1/100 - d2/100), 2) * (1 - d3/100), 2) * (1 + iva_rec/100 + pperc/100), 2) end) end
    ) order by (nuevo <> 'neto' and res_nuevo in ('Mayor','Menor') and not dejado) desc, lower(nombre)), '[]'::jsonb))
  into v from r;
  return v;
end $function$;

-- Aumentar/Bajar desde la Web: Costo-01 = precio de la web sin IVA; los descuentos del producto quedan; recalcular_producto. Solo Ly.
create or replace function public.panel_costo_web_decidir(p_prod integer, p_accion text)
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare v_user text := public.panel_quien(); w public.panel_costo_web; v_prov integer; v_cb numeric; v_nom text; v_iva numeric; v_c01 numeric; v_neto numeric; v_nuevo numeric;
begin
  if coalesce(public.panel_perfil(),'') <> 'absoluta' then raise exception 'Solo Ly puede cambiar costos.'; end if;
  if p_accion not in ('aplicar','dejar') then raise exception 'acción inválida'; end if;
  select p.id_proveedor, p.costo_base, p.nombre, coalesce(p.iva_pct, case when p.tiene_iva then 21 else 0 end) into v_prov, v_cb, v_nom, v_iva from public.productos p where p.id_producto = p_prod;
  if not found then raise exception 'Producto inexistente.'; end if;
  select * into w from public.panel_costo_web where id_producto = p_prod;
  if not found or w.precio_web is null or w.precio_web <= 0 then raise exception 'Este producto no tiene precio leído en la web.'; end if;
  v_c01 := case when coalesce(w.iva_incluido, true) then round(w.precio_web / (1 + v_iva/100), 2) else round(w.precio_web, 2) end;
  select pr.costo_unitario into v_neto from public.precios pr where pr.id_producto = p_prod;
  if p_accion = 'aplicar' then
    update public.productos set costo_base = v_c01, fecha_actualizacion = now(), usuario_actualizacion = coalesce(v_user,'panel') where id_producto = p_prod;
    v_nuevo := public.recalcular_producto(p_prod);
  end if;
  insert into public.panel_costo_decision (id_producto, id_item, fuente, accion, costo_base_antes, costo_base_nuevo, neto_antes, neto_nuevo, por)
  values (p_prod, null, 'web', p_accion, v_cb, case when p_accion='aplicar' then v_c01 end, v_neto, v_nuevo, coalesce(v_user,'panel'));
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable, datos_anteriores, datos_nuevos)
  values ('PROVEEDORES', case when p_accion='aplicar' then 'COSTO_WEB_APLICADO' else 'COSTO_WEB_DEJADO' end,
    'Producto '||p_prod||' ('||coalesce(v_nom,'')||'): '||case when p_accion='aplicar' then 'Costo-01 '||coalesce(v_cb::text,'sin costo')||' → '||v_c01||' (web '||w.precio_web||'), Neto final '||coalesce(v_neto::text,'sin costo')||' → '||coalesce(v_nuevo::text,'sin recalcular') else 'se deja el costo como está (web '||w.precio_web||')' end,
    coalesce(v_user,'panel'), jsonb_build_object('costo_base',v_cb,'neto',v_neto), jsonb_build_object('costo_base',case when p_accion='aplicar' then v_c01 end,'neto',v_nuevo,'precio_web',w.precio_web,'leido_at',w.leido_at));
  return public.panel_costo_comparacion(v_prov);
end $function$;
revoke all on function public.panel_costo_web_decidir(integer,text) from public, anon;
grant execute on function public.panel_costo_web_decidir(integer,text) to authenticated;
