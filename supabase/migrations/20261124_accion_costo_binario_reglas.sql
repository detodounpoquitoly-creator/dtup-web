-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261124165702 ('accion_costo_binario_reglas'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

update public.regla_impacto_proveedor
   set accion_costo = 'sin_accion', actualizado_por = 'costo binario Si/No', actualizado_at = now()
 where accion_costo = 'resta'
   and (id_proveedor, tipo_comprobante) in ((27, 'NOTA_CREDITO_A'), (60, 'NOTA_CREDITO_X'));
