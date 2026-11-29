-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261005100807 ('expirar_pedidos_web_pendientes'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create extension if not exists pg_cron;

create or replace function public.expirar_pedidos_pendientes(p_horas integer default 24)
returns integer
language plpgsql
security definer
set search_path to 'public'
as $$
declare v record; it record; v_nuevo numeric; n integer := 0;
begin
  for v in
    select id_venta from public.ventas
    where canal = 'WEB' and estado = 'PENDIENTE'
      and fecha_venta < now() - make_interval(hours => p_horas)
      and not exists (select 1 from public.pagos p where p.id_venta = ventas.id_venta)
    for update skip locked
  loop
    for it in select id_producto, cantidad from public.items_venta where id_venta = v.id_venta loop
      update public.productos set stock_actual = stock_actual + it.cantidad, fecha_actualizacion = now()
        where id_producto = it.id_producto returning stock_actual into v_nuevo;
      insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
      values (it.id_producto, 'ENTRADA', it.cantidad, v_nuevo, 'EXPIRACION_PEDIDO', v.id_venta::text, 'SISTEMA');
    end loop;
    update public.ventas set estado = 'ANULADA', motivo_anulacion = 'Expirado sin pago (liberación automática)' where id_venta = v.id_venta;
    n := n + 1;
  end loop;
  return n;
end $$;

revoke all on function public.expirar_pedidos_pendientes(integer) from public, anon, authenticated;

select cron.schedule('expirar-pedidos-pendientes', '0 * * * *', 'select public.expirar_pedidos_pendientes(24)');
