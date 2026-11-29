-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261004235911 ('unificar_medios_pago'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

update medios_pago set activo=false, nombre='(dup) '||nombre where id_medio in (5,9);
update medios_pago set activo=false where id_medio in (2,3);
update medios_pago set nombre='Efectivo' where id_medio=1;
update medios_pago set nombre='Mercado Pago', tipo='BILLETERA' where id_medio=4;
