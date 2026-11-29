-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261110124357 ('imagen_candidatas_vendedor'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

drop policy if exists imagen_candidatas_admin on public.imagen_candidatas;
create policy imagen_candidatas_admin_o_imagen on public.imagen_candidatas for all
  using (public.es_admin() or public.tiene_permiso('productos.imagen'))
  with check (public.es_admin() or public.tiene_permiso('productos.imagen'));
