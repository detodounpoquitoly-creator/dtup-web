-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261112194918 ('precios_lectura_publica_catalogo'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

REVOKE SELECT ON public.precios FROM anon;
GRANT SELECT (id_producto, precio_publico) ON public.precios TO anon;
DROP POLICY IF EXISTS precios_publico_catalogo ON public.precios;
CREATE POLICY precios_publico_catalogo ON public.precios FOR SELECT TO anon USING (true);
