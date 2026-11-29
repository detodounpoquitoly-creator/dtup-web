-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261011062030 ('crear_archivos_procesados'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create table if not exists public.archivos_procesados (
  id_archivo_drive text primary key,
  nombre text not null,
  tipo_documento text not null check (tipo_documento in ('factura','pago','remito','no_valido','otro')),
  numero_comprobante text,
  fecha_documento date,
  estado text not null check (estado in ('pendiente','revision','procesado')),
  id_proveedor integer,
  id_comprobante integer,
  id_movimiento_cc integer,
  fecha_registro timestamp not null default now()
);
create index if not exists idx_archivos_procesados_numero on public.archivos_procesados (numero_comprobante);
alter table public.archivos_procesados enable row level security;
insert into public.archivos_procesados (id_archivo_drive, nombre, tipo_documento, numero_comprobante, fecha_documento, estado, id_proveedor, id_movimiento_cc)
values ('1F8SvGDtQ8p0NVRiLAYUyWyMme2WrBv45', 'comprobante_182657472752.png', 'pago', '182657472752', '2026-10-06', 'procesado', 8, 5)
on conflict (id_archivo_drive) do nothing;
