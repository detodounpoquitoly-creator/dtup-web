-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261110122452 ('imagen_candidatas'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create table if not exists public.imagen_candidatas (
  id bigserial primary key,
  id_producto integer not null references public.productos(id_producto) on delete cascade,
  url text not null,
  fuente text,
  creada_at timestamptz not null default now(),
  unique (id_producto, url)
);
alter table public.imagen_candidatas enable row level security;
create policy imagen_candidatas_admin on public.imagen_candidatas for all using (public.es_admin()) with check (public.es_admin());
insert into public.imagen_candidatas (id_producto, url, fuente)
  select id_producto, imagen_url_opcion, 'legacy' from public.productos
  where imagen_url_opcion is not null and imagen_url_opcion <> ''
  on conflict do nothing;
update public.productos set imagen_url_opcion = null where imagen_url_opcion is not null;
