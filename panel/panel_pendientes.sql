CREATE OR REPLACE FUNCTION public.panel_pendientes()
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO ''
AS $b$
-- Ly 30/12 (la Comparación de costos la trae la pantalla aparte, por proveedor): "QUE NO ADIVINO LAS COSAS, SINO ES QUE ME LAS MUESTRA." Vista Pendientes, solo Absoluta. Solo lee: no cambia, no aprueba, no aplica.
declare r record; j jsonb; out jsonb := '[]'::jsonb;
begin
  if not exists (select 1 from public.panel_perfiles p where lower(p.email) = lower(coalesce(auth.jwt()->>'email','')) and p.perfil = 'absoluta') then
    raise exception 'sin acceso';
  end if;
  for r in
    select p.id_proveedor id, coalesce(nullif(trim(p.nombre_corto),''), p.razon_social) n, cp.saldo_deuda saldo
    from public.proveedores p left join public.cuentas_proveedor cp using (id_proveedor)
    where coalesce(p.estado,'') <> 'BORRADO'
      and (cp.id_proveedor is not null or exists (select 1 from public.productos x where x.id_proveedor = p.id_proveedor and x.estado = 'ACTIVO')
           or exists (select 1 from public.comprobantes_compra c where c.id_proveedor = p.id_proveedor))
  loop
    with c as (select c.*, regexp_replace(c.numero_comprobante,'\D','','g') dig from public.comprobantes_compra c where c.id_proveedor = r.id),
    m as (select m.*, regexp_replace(coalesce(m.referencia_id,'')||' '||m.concepto,'\D','','g') dig from public.movimientos_cuenta_proveedor m where m.id_proveedor = r.id),
    mc as (select m.*, (select count(*) from c where m.referencia_id = c.numero_comprobante or (length(c.dig) >= 6 and position(ltrim(c.dig,'0') in m.dig) > 0)) nc from m),
    cm2 as (select c.id_comprobante, count(m.*) nmov from c join m on m.referencia_id not like 'anula-%' and (m.referencia_id = c.numero_comprobante or (length(c.dig) >= 6 and position(ltrim(c.dig,'0') in m.dig) > 0)) group by 1)
    select jsonb_build_object(
      'id', r.id, 'n', r.n, 'saldo', r.saldo,
      'lista', (select coalesce(sum(case when tipo_comprobante ~* 'NOTA_CREDITO|RECIBO|TRANSFERENCIA|PAGO' then -total_comprobante else total_comprobante end),0) from c where estado = 'APROBADO' and cta_cte_aplicada_at is not null)
             + (select coalesce(sum(case when tipo = 'DEBITO' then importe else -importe end),0) from mc where nc = 0),
      'fuente', (select f.costo_fuente from public.panel_proveedor_ficha f where f.id_proveedor = r.id),
      'prod', (select count(*) from public.productos x where x.id_proveedor = r.id and x.estado = 'ACTIVO'),
      'sin_vinc', coalesce((select jsonb_agg(jsonb_build_object('id', c.id_comprobante, 'num', c.numero_comprobante, 'f', c.fecha_comprobante, 'n', k.n) order by c.fecha_comprobante)
          from (select i.id_comprobante, count(*) n from public.items_compra i join c on c.id_comprobante = i.id_comprobante where c.estado = 'APROBADO' and i.id_producto is null group by 1) k join c on c.id_comprobante = k.id_comprobante), '[]'::jsonb),
      'sin_costo', coalesce((select jsonb_agg(jsonb_build_object('id', x.id_producto, 'n', x.nombre) order by x.nombre) from public.productos x where x.id_proveedor = r.id and x.estado = 'ACTIVO' and coalesce(x.costo_base,0) = 0), '[]'::jsonb),
      'falta_papel', coalesce((select jsonb_agg(jsonb_build_object('id', id_movimiento_cc, 't', tipo, 'num', concepto, 'f', fecha_operacion, 'tot', importe) order by fecha_operacion) from mc where nc = 0), '[]'::jsonb),
      'sin_aplicar', coalesce((select jsonb_agg(jsonb_build_object('id', id_comprobante, 't', tipo_comprobante, 'num', numero_comprobante, 'f', fecha_comprobante, 'tot', total_comprobante) order by fecha_comprobante) from c where estado = 'APROBADO' and cta_cte_aplicada_at is null and coalesce(imputa_cta_cte,false)), '[]'::jsonb),
      'sin_aprobar', coalesce((select jsonb_agg(jsonb_build_object('id', id_comprobante, 't', tipo_comprobante, 'num', numero_comprobante, 'f', fecha_comprobante, 'tot', total_comprobante, 'e', estado) order by fecha_comprobante) from c where estado <> 'APROBADO'), '[]'::jsonb),
      'dobles', coalesce((select jsonb_agg(jsonb_build_object('id', c.id_comprobante, 't', c.tipo_comprobante, 'num', c.numero_comprobante, 'f', c.fecha_comprobante, 'tot', c.total_comprobante, 'nmov', cm2.nmov) order by c.fecha_comprobante)
          from cm2 join c using (id_comprobante) where cm2.nmov > 1
           and not exists (select 1 from m a where a.referencia_id like 'anula-%' and a.concepto like '%'||c.numero_comprobante||'%')), '[]'::jsonb),
      'signo', coalesce((select jsonb_agg(jsonb_build_object('id', c.id_comprobante, 't', c.tipo_comprobante, 'num', c.numero_comprobante, 'f', c.fecha_comprobante, 'tot', c.total_comprobante, 'mov', m.tipo) order by c.fecha_comprobante)
          from c join m on m.referencia_id = c.numero_comprobante
          where (c.tipo_comprobante ~* 'NOTA_CREDITO|TRANSFERENCIA|RECIBO|PAGO' and m.tipo = 'DEBITO') or (c.tipo_comprobante ~* '^FACTURA|NOTA_DEBITO' and m.tipo in ('PAGO','CREDITO'))), '[]'::jsonb)
    ) into j;
    out := out || j;
  end loop;
  return jsonb_build_object('at', now(), 'prov', out,
    'sin_prov', (select count(*) from public.productos where estado = 'ACTIVO' and id_proveedor is null),
    'sin_costo_sin_prov', coalesce((select jsonb_agg(jsonb_build_object('id', id_producto, 'n', nombre) order by nombre) from public.productos where estado = 'ACTIVO' and id_proveedor is null and coalesce(costo_base,0) = 0), '[]'::jsonb),
    'que_hago', coalesce((select jsonb_agg(jsonb_build_object('id', i.id_producto, 'n', x.nombre, 'texto', left(i.texto, 200), 'f', i.fecha) order by i.fecha) from public.panel_producto_instruccion i left join public.productos x on x.id_producto = i.id_producto where not coalesce(i.hecho,false)), '[]'::jsonb));
end $b$;
