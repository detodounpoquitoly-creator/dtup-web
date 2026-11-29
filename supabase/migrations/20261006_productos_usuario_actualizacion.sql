-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261006042738 ('productos_usuario_actualizacion'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

ALTER TABLE public.productos ADD COLUMN IF NOT EXISTS usuario_actualizacion VARCHAR(150);
