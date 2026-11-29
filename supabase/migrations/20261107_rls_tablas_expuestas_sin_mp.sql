-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261107111440 ('rls_tablas_expuestas_sin_mp'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

ALTER TABLE "public"."tipos_comprobante" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."avisos" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."regla_impacto_historial" ENABLE ROW LEVEL SECURITY;
