-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261107120623 ('rls_mp_transacciones'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

ALTER TABLE "public"."mp_transacciones" ENABLE ROW LEVEL SECURITY;
