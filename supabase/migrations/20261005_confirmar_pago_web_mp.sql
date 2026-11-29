-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261005055707 ('confirmar_pago_web_mp'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

alter table public.ventas add column if not exists mp_payment_id text;
create unique index if not exists ventas_mp_payment_id_uq on public.ventas (mp_payment_id) where mp_payment_id is not null;

create or replace function public.confirmar_pago_web(p_id_venta integer, p_mp_payment_id text, p_monto numeric)
returns text
language plpgsql
security definer
set search_path to 'public'
as $$
declare v record; v_medio integer;
begin
  select * into v from public.ventas where id_venta = p_id_venta and canal = 'WEB' for update;
  if not found then return 'INEXISTENTE'; end if;
  if v.estado = 'PAGADA' or v.estado = 'ENTREGADA' then return 'YA_PAGADO'; end if;
  if v.estado = 'ANULADA' then return 'ANULADO'; end if;
  if p_monto + 0.01 < v.total then return 'MONTO_INSUFICIENTE'; end if;
  select id_medio into v_medio from public.medios_pago where activo and nombre ilike '%mercado%' order by id_medio limit 1;
  insert into public.pagos (id_venta, id_medio, monto) values (v.id_venta, coalesce(v_medio, v.id_medio_pedido), v.total);
  update public.ventas set estado = 'PAGADA', mp_payment_id = p_mp_payment_id where id_venta = v.id_venta;
  return 'OK';
end $$;

revoke all on function public.confirmar_pago_web(integer, text, numeric) from public, anon, authenticated;
grant execute on function public.confirmar_pago_web(integer, text, numeric) to service_role;
