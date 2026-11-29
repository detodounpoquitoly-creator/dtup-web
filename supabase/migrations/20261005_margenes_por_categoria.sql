-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261005005518 ('margenes_por_categoria'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create table public.margenes_categoria (
  id_margen serial primary key,
  categoria text not null,
  presentacion text not null,
  margen numeric(6,2) not null check (margen >= 0),
  unique (categoria, presentacion)
);
alter table public.margenes_categoria enable row level security;
create policy web_admin_all on public.margenes_categoria for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy web_staff_sel on public.margenes_categoria for select to authenticated using (public.es_staff());
insert into public.margenes_categoria (categoria, presentacion, margen) values
 ('ARTICULOS','No',55),('ARTICULOS','x1',45),('ARTICULOS','x3',35),('ARTICULOS','x5',25),
 ('ALIMENTOS','No',35),('ALIMENTOS','x1',55),('ALIMENTOS','x3',50),('ALIMENTOS','x5',45),
 ('QUIMICOS','No',55),('QUIMICOS','250 cc',55),('QUIMICOS','500 cc',45),('QUIMICOS','1 litro',35),('QUIMICOS','5 litros',25);
