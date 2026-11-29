-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261112195547 ('catalogo_web_lectura_anon'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

REVOKE SELECT ON public.productos FROM anon;
GRANT SELECT (id_producto, nombre, marca, descripcion, imagen_url, categoria, es_fraccion, tipo_fraccion, id_producto_padre, cantidad_fraccion, estado, visible_web) ON public.productos TO anon;
DROP POLICY IF EXISTS productos_catalogo_anon ON public.productos;
CREATE POLICY productos_catalogo_anon ON public.productos FOR SELECT TO anon USING (estado = 'ACTIVO' AND visible_web);
