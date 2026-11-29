-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261004233138 ('pedido_items_view'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create or replace view public.pedido_items as
select i.id_venta, p.nombre, p.es_fraccion, p.tipo_fraccion, i.cantidad, i.precio_unitario, i.importe_total
from public.items_venta i
join public.ventas v on v.id_venta = i.id_venta
join public.productos p on p.id_producto = i.id_producto
left join public.clientes c on c.id_cliente = v.id_cliente
where public.es_staff() or c.user_id = auth.uid();
revoke all on public.pedido_items from anon;
grant select on public.pedido_items to authenticated;
