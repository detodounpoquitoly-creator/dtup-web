-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261124111317 ('bloque2_costo_binario'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.corregir_impacto_comprobante(integer,boolean,boolean,text,text,boolean)'::regprocedure);
  n := d;
  n := replace(n, $p$  if v_costo is true and c.imputa_costo is distinct from true and acc_cto not in ('suma','resta') then
    raise exception 'Sin acción de costo para proveedor % tipo %', c.id_proveedor, c.tipo_comprobante;
  end if;
$p$, '');
  n := replace(n, $p$c.imputa_costo is distinct from true and acc_cto = 'suma'$p$, $p$c.imputa_costo is distinct from true$p$);
  n := replace(n, $p$v_costo is distinct from true and acc_cto = 'suma'$p$, $p$v_costo is distinct from true$p$);
  n := replace(n, $p$case when v_costo is true then acc_cto else 'sin_accion' end$p$, $p$case when v_costo is true then 'suma' else 'sin_accion' end$p$);
  if n = d or n like '%acc_cto = ''suma''%' or n like '%Sin acción de costo%' then
    raise exception 'El parche no se aplicó por completo';
  end if;
  execute n;
end $do$;
