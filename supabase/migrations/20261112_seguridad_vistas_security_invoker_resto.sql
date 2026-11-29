-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261112195124 ('seguridad_vistas_security_invoker_resto'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

ALTER VIEW public.catalogo_web SET (security_invoker = true);
ALTER VIEW public.precios_venta SET (security_invoker = true);
ALTER VIEW public.panel_productos SET (security_invoker = true);
ALTER VIEW public.pedido_items SET (security_invoker = true);
