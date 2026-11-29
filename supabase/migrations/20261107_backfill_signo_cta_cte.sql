-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261107043704 ('backfill_signo_cta_cte'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

with neto as (
  select c.id_comprobante,
         coalesce(sum(case when m.tipo = 'DEBITO' then m.importe else -m.importe end), 0) as n
    from comprobantes_compra c
    left join movimientos_cuenta_proveedor m
      on m.id_proveedor = c.id_proveedor
     and m.referencia_id in (c.numero_comprobante, 'COMP_' || c.id_comprobante)
   where c.cta_cte_aplicada_at is not null
     and c.signo_cta_cte is null
   group by c.id_comprobante
)
update comprobantes_compra c
   set signo_cta_cte = case when n.n > 0 then 1 else -1 end
  from neto n
 where c.id_comprobante = n.id_comprobante
   and n.n <> 0;
