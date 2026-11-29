-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261004233509 ('endurecer_funciones_y_vistas_propias'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on public.panel_productos from anon;
revoke all on public.pedido_items from anon;
