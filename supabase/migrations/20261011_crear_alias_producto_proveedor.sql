-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261011063546 ('crear_alias_producto_proveedor'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create table if not exists public.alias_producto_proveedor (
  id_alias serial primary key,
  id_proveedor integer not null references public.proveedores(id_proveedor),
  descripcion_original text not null,
  id_producto integer not null references public.productos(id_producto),
  usuario_responsable text not null default 'Ly',
  fecha_creacion timestamp not null default now(),
  constraint alias_proveedor_descripcion_unica unique (id_proveedor, descripcion_original)
);
create index if not exists idx_alias_producto on public.alias_producto_proveedor (id_producto);
alter table public.alias_producto_proveedor enable row level security;
