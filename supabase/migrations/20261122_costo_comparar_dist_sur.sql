-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261122233407 ('costo_comparar_dist_sur'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

update public.regla_impacto_proveedor set accion_costo = 'compara', actualizado_por = 'regla Ly: comparar costo', actualizado_at = now() where id_proveedor = 12 and tipo_comprobante = 'COMPROBANTE_X';
