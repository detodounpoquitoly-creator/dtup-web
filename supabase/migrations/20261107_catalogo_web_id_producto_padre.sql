-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261107102746 ('catalogo_web_id_producto_padre'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create or replace view catalogo_web as SELECT p.id_producto, p.nombre, p.marca, p.descripcion, p.imagen_url, p.categoria, p.es_fraccion, p.tipo_fraccion, pr.precio_publico, true AS disponible, ( SELECT o.precio_oferta FROM ofertas o WHERE o.id_producto = p.id_producto AND o.activa AND o.desde <= now() AND (o.hasta IS NULL OR o.hasta > now()) ORDER BY o.desde DESC LIMIT 1) AS precio_oferta, p.id_producto_padre, p.cantidad_fraccion FROM productos p LEFT JOIN precios pr ON pr.id_producto = p.id_producto WHERE p.estado::text = 'ACTIVO'::text AND p.visible_web;
