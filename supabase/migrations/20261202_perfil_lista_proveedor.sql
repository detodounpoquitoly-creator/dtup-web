-- Datos de la lista de cada proveedor (separador, columnas, IVA incluido, descuento, IVA y percepciones).
-- Se cargan una vez; en las siguientes listas se confirman o editan. Se puede correr más de una vez.
create table if not exists public.perfil_lista_proveedor (
  id_proveedor integer primary key references public.proveedores(id_proveedor) on delete cascade,
  datos jsonb not null,
  usuario_responsable text,
  fecha timestamptz not null default now()
);

alter table public.perfil_lista_proveedor enable row level security;
drop policy if exists perfil_lista_proveedor_admin on public.perfil_lista_proveedor;
create policy perfil_lista_proveedor_admin on public.perfil_lista_proveedor
  for all to authenticated using (public.es_admin()) with check (public.es_admin());
grant select, insert, update, delete on public.perfil_lista_proveedor to authenticated;
