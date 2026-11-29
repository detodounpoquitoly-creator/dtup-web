-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261006044649 ('productos_precio_referencia'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

alter table public.productos add column if not exists precio_referencia boolean not null default false;
update public.productos p set precio_referencia = true
from public.precios pr
where pr.id_producto = p.id_producto and coalesce(pr.costo_unitario,0) <= 0 and coalesce(pr.precio_publico,0) > 0;
