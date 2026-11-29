-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261006125925 ('venta_sin_bloqueo_por_stock'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

do $$
declare f record; d text;
begin
  for f in select p.oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace
           where n.nspname='public' and p.proname in ('crear_pedido','crear_venta') loop
    d := pg_get_functiondef(f.oid);
    d := regexp_replace(d, '\n[ \t]*if prod\.stock_actual < v_cant then raise exception[^\n]*', '', 'g');
    execute d;
  end loop;
end $$;

create or replace view public.catalogo_web as
select p.id_producto, p.nombre, p.marca, p.descripcion, p.imagen_url, p.categoria, p.es_fraccion, p.tipo_fraccion,
       pr.precio_publico,
       true as disponible,
       (select o.precio_oferta from ofertas o
         where o.id_producto = p.id_producto and o.activa and o.desde <= now() and (o.hasta is null or o.hasta > now())
         order by o.desde desc limit 1) as precio_oferta
from productos p left join precios pr on pr.id_producto = p.id_producto
where p.estado::text = 'ACTIVO' and p.visible_web;
