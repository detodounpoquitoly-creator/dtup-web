-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261122114102 ('permisos_drive'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

alter table public.perfiles drop constraint if exists perfiles_permisos_validos;
alter table public.perfiles add constraint perfiles_permisos_validos check (permisos <@ array[
  'stock','ventas','pedidos','productos','ofertas','ingreso','compras','proveedores','propuestas','drive',
  'productos.datos','productos.imagen','productos.stock','productos.publicar','productos.precios','productos.costos'
]::text[]);
