-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261125072046 ('receta_costo'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

alter table public.productos
  add column if not exists receta_id_producto integer references public.productos(id_producto),
  add column if not exists receta_pct numeric(7,3),
  add column if not exists receta_cantidad numeric(12,5);

alter table public.productos drop constraint if exists productos_receta_chk;
alter table public.productos add constraint productos_receta_chk check (
  (receta_id_producto is null and receta_pct is null and receta_cantidad is null)
  or (receta_id_producto is not null and receta_id_producto <> id_producto
      and ((receta_pct is not null and receta_pct > 0 and receta_cantidad is null)
        or (receta_cantidad is not null and receta_cantidad > 0 and receta_pct is null)))
);

create index if not exists productos_receta_idx on public.productos (receta_id_producto) where receta_id_producto is not null;

comment on column public.productos.receta_id_producto is 'Producto base del que sale el costo base de este producto (receta).';
comment on column public.productos.receta_pct is 'Porcentaje del costo base del producto base (75 = 75 %). Excluyente con receta_cantidad.';
comment on column public.productos.receta_cantidad is 'Cantidad multiplicada por el costo base del producto base. Excluyente con receta_pct.';
