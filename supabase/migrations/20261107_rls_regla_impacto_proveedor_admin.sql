-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261107030411 ('rls_regla_impacto_proveedor_admin'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

alter table public.regla_impacto_proveedor enable row level security; create policy regla_impacto_admin_select on public.regla_impacto_proveedor for select to authenticated using (exists (select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'administrador'));
