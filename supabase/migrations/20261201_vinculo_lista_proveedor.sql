-- Vínculos de las listas de proveedor: una fila de la lista (por descripción o por código del proveedor) → un producto.
-- Se guardan al elegirlos en la pantalla y la próxima lista los toma sola. Se puede correr más de una vez.
create table if not exists public.vinculo_lista_proveedor (
  id_vinculo bigint generated always as identity primary key,
  id_proveedor integer not null references public.proveedores(id_proveedor) on delete cascade,
  tipo text not null check (tipo in ('codigo', 'descripcion')),
  clave text not null,
  texto_original text not null,
  id_producto integer not null references public.productos(id_producto) on delete cascade,
  usuario_responsable text,
  fecha timestamptz not null default now(),
  unique (id_proveedor, tipo, clave)
);

alter table public.vinculo_lista_proveedor enable row level security;
drop policy if exists vinculo_lista_proveedor_admin on public.vinculo_lista_proveedor;
create policy vinculo_lista_proveedor_admin on public.vinculo_lista_proveedor
  for all to authenticated using (public.es_admin()) with check (public.es_admin());
grant select, insert, update, delete on public.vinculo_lista_proveedor to authenticated;
