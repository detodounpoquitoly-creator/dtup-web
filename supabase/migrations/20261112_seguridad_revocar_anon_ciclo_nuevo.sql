-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261112193028 ('seguridad_revocar_anon_ciclo_nuevo'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

REVOKE EXECUTE ON FUNCTION public.cargar_comprobante_json_nuevo(text, text, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cargar_comprobante_json_nuevo(text, text, jsonb, text) TO authenticated, service_role;
