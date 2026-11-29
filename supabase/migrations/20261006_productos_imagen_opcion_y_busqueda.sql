-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261006160620 ('productos_imagen_opcion_y_busqueda'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

alter table public.productos
  add column if not exists imagen_url_opcion text,
  add column if not exists imagen_intentada_at timestamptz;
