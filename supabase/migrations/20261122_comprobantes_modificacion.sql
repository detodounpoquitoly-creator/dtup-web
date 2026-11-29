-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261122112126 ('comprobantes_modificacion'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

alter table public.comprobantes_compra
  add column if not exists fecha_modificacion timestamptz,
  add column if not exists usuario_modificacion text;
