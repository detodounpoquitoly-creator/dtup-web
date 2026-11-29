-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261127073237 ('borrar_comprobante_nuevo'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create or replace function public.borrar_comprobante(p_id integer, p_usuario text)
 returns text
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  c comprobantes_compra%rowtype; m record; st record; v_previa jsonb; v_items jsonb; v_stock numeric;
begin
  select * into c from comprobantes_compra where id_comprobante = p_id for update;
  if not found then raise exception 'Comprobante % no existe', p_id; end if;
  -- Bloquea los productos antes de calcular, para que el stock no cambie en el medio.
  perform 1 from productos where id_producto in (select t.id_producto from comprobante_stock(p_id) t)
    order by id_producto for update;
  v_previa := borrar_comprobante_previa(p_id);
  if v_previa ->> 'bloqueo' is not null then raise exception '%', v_previa ->> 'bloqueo'; end if;
  select coalesce(jsonb_agg(to_jsonb(i) order by i.id_item), '[]'::jsonb) into v_items from items_compra i where i.id_comprobante = p_id;

  -- Stock: un movimiento inverso por producto (queda referenciado al id del comprobante).
  for st in select * from comprobante_stock(p_id) t where t.neto <> 0 loop
    update productos set stock_actual = coalesce(stock_actual, 0) - st.neto, fecha_actualizacion = now()
     where id_producto = st.id_producto returning stock_actual into v_stock;
    insert into movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
    values (st.id_producto, case when st.neto > 0 then 'SALIDA' else 'ENTRADA' end, abs(st.neto), v_stock,
            'REVERSA_COMPRA', p_id::text, left(p_usuario, 150));
  end loop;
  -- Lo que estaba en espera nunca entró al stock: se quita para que no entre después.
  delete from ingresos_sin_confirmar where nota like 'comprobante:' || p_id::text || ':item:%';

  -- Cuenta corriente: sólo los movimientos propios; los pagos cargados a mano se conservan.
  for m in
    select mv.*, t.efecto from comprobante_movimientos_cc(c.id_proveedor, c.numero_comprobante) t
      join movimientos_cuenta_proveedor mv on mv.id_movimiento_cc = t.id_movimiento_cc
     where t.clase = 'propio' order by mv.id_movimiento_cc desc
  loop
    update movimientos_cuenta_proveedor set saldo_resultante = saldo_resultante - m.efecto
     where id_proveedor = m.id_proveedor and id_movimiento_cc > m.id_movimiento_cc;
    insert into cuentas_proveedor (id_proveedor, saldo_deuda) values (m.id_proveedor, 0) on conflict (id_proveedor) do nothing;
    update cuentas_proveedor set saldo_deuda = saldo_deuda - m.efecto, fecha_actualizacion = now() where id_proveedor = m.id_proveedor;
    update archivos_procesados set id_movimiento_cc = null where id_movimiento_cc = m.id_movimiento_cc;
    delete from movimientos_cuenta_proveedor where id_movimiento_cc = m.id_movimiento_cc;
  end loop;

  delete from avisos where id_comprobante = p_id;
  update archivos_procesados set id_comprobante = null, estado = 'revision' where id_comprobante = p_id;
  insert into auditoria (modulo, accion, descripcion, usuario_responsable, datos_anteriores, datos_nuevos)
  values ('comprobantes', 'BORRAR',
          'Comprobante ' || c.numero_comprobante || ' borrado (' || (v_previa ->> 'movimientos_cc') || ' mov. cta cte y '
            || (v_previa ->> 'movimientos_stock') || ' mov. de stock revertidos)',
          left(p_usuario, 150), to_jsonb(c) || jsonb_build_object('items', v_items), v_previa);
  delete from items_compra where id_comprobante = p_id;
  delete from comprobantes_compra where id_comprobante = p_id;
  return 'ok';
end $function$;

revoke execute on function public.borrar_comprobante(integer, text) from public, anon, authenticated;
grant execute on function public.borrar_comprobante(integer, text) to service_role;
