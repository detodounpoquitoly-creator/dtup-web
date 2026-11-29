-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261112194714 ('seguridad_vistas_costos_invoker'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

ALTER VIEW public.v_costos_comprobante SET (security_invoker = true);
ALTER VIEW public.items_compra_pendientes_limpios SET (security_invoker = true);
