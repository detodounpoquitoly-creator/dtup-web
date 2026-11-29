-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261005045804 ('propuestas_producto_nuevo'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

alter table public.propuestas_compra
  alter column id_producto drop not null,
  add column if not exists nombre_nuevo text,
  add column if not exists categoria_nueva text,
  add column if not exists proveedores_evaluar text,
  add column if not exists costos_referencia text,
  add column if not exists buscar_proveedor boolean not null default false;
alter table public.propuestas_compra
  add constraint propuesta_producto_o_nombre check (id_producto is not null or nullif(trim(nombre_nuevo),'') is not null);
