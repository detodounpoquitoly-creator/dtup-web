-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261124111722 ('revocar_anon_fijar_accion_7args'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

revoke execute on function public.fijar_accion_proveedor_tipo(integer, text, text, text, text, text, text) from public, anon;
grant execute on function public.fijar_accion_proveedor_tipo(integer, text, text, text, text, text, text) to authenticated, service_role;
