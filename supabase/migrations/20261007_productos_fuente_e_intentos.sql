-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261007215018 ('productos_fuente_e_intentos'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

alter table public.productos
  add column if not exists fuente_url text,
  add column if not exists imagen_intentos smallint not null default 0;
