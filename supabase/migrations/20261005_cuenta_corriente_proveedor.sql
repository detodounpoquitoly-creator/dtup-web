-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261005003026 ('cuenta_corriente_proveedor'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create or replace function public.registrar_movimiento_proveedor(
  p_id_proveedor integer, p_tipo text, p_importe numeric, p_medio text default null,
  p_fecha date default current_date, p_referencia text default null, p_obs text default null)
returns numeric language plpgsql security definer set search_path = public as $$
declare v_saldo numeric; v_nuevo numeric; v_user text; v_mov int; v_cred boolean;
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  if p_tipo not in ('PAGO','NOTA_CREDITO','NOTA_DEBITO') then raise exception 'Tipo inválido'; end if;
  if p_importe is null or p_importe <= 0 then raise exception 'El importe debe ser mayor a cero'; end if;
  if p_tipo = 'PAGO' and coalesce(trim(p_medio),'') = '' then raise exception 'Falta el medio de pago'; end if;
  select saldo_deuda into v_saldo from cuentas_proveedor where id_proveedor = p_id_proveedor for update;
  if not found then
    if not exists (select 1 from proveedores where id_proveedor = p_id_proveedor) then raise exception 'Proveedor inexistente'; end if;
    insert into cuentas_proveedor (id_proveedor, saldo_deuda) values (p_id_proveedor, 0); v_saldo := 0;
  end if;
  v_cred := p_tipo in ('PAGO','NOTA_CREDITO');
  if v_cred and p_importe > coalesce(v_saldo,0) + 0.005 then raise exception 'El importe ($%) supera la deuda actual ($%)', p_importe, coalesce(v_saldo,0); end if;
  v_nuevo := case when v_cred then coalesce(v_saldo,0) - p_importe else coalesce(v_saldo,0) + p_importe end;
  select coalesce(nombre, auth.uid()::text) into v_user from perfiles where id = auth.uid();
  update cuentas_proveedor set saldo_deuda = v_nuevo, fecha_actualizacion = now() where id_proveedor = p_id_proveedor;
  insert into movimientos_cuenta_proveedor (id_proveedor, tipo, concepto, referencia_id, importe, saldo_resultante, usuario_responsable, fecha_operacion)
  values (p_id_proveedor, case when v_cred then 'CREDITO' else 'DEBITO' end,
          case p_tipo when 'PAGO' then 'Pago via '||p_medio else replace(p_tipo,'_',' ')||coalesce(': '||p_obs,'') end,
          p_referencia, p_importe, v_nuevo, v_user, p_fecha)
  returning id_movimiento_cc into v_mov;
  if p_tipo = 'PAGO' then
    insert into pagos_proveedor (id_proveedor, id_movimiento_cc, medio_pago, monto, numero_referencia, fecha_pago, observaciones, usuario_responsable)
    values (p_id_proveedor, v_mov, p_medio, p_importe, p_referencia, p_fecha, p_obs, v_user);
  end if;
  insert into auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('PROVEEDORES', p_tipo, p_tipo||' $'||p_importe||' proveedor '||p_id_proveedor||'. Saldo $'||coalesce(v_saldo,0)||' → $'||v_nuevo, v_user);
  return v_nuevo;
end $$;
revoke all on function public.registrar_movimiento_proveedor(integer,text,numeric,text,date,text,text) from public, anon;
grant execute on function public.registrar_movimiento_proveedor(integer,text,numeric,text,date,text,text) to authenticated;
