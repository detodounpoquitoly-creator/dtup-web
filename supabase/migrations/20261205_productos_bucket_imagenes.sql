-- Bucket público para las imágenes de productos descargadas de las URLs externas
-- (ver scripts/descargar-imagenes-productos.mjs). productos.imagen_url pasa a
-- apuntar acá; la URL original queda en el manifiesto local y en imagen_url_opcion.
insert into storage.buckets (id, name, public) values ('productos', 'productos', true) on conflict (id) do nothing;
create policy "productos lectura publica" on storage.objects for select using (bucket_id = 'productos');
create policy "productos admin sube" on storage.objects for insert to authenticated
  with check (bucket_id = 'productos' and exists (select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'administrador'));
create policy "productos admin reemplaza" on storage.objects for update to authenticated
  using (bucket_id = 'productos' and exists (select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'administrador'))
  with check (bucket_id = 'productos' and exists (select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'administrador'));
create policy "productos admin borra" on storage.objects for delete to authenticated
  using (bucket_id = 'productos' and exists (select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'administrador'));
