-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261005101424 ('ventas_update_solo_admin'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

drop policy if exists web_ventas_upd on public.ventas;
create policy web_ventas_upd on public.ventas for update to authenticated using (public.es_admin()) with check (public.es_admin());
select pg_get_functiondef('public.es_staff()'::regprocedure);
