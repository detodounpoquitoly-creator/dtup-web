-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261030221710 ('resolver_comprobante_impacto_cta_cte'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

-- ================================================================
-- MIGRACIÓN: impacto automático en CC al aprobar comprobante
-- Fecha: 2026-10-30
-- Motivo: resolver_comprobante no insertaba en movimientos_cuenta_proveedor
-- ================================================================

-- ----------------------------------------------------------------
-- PARTE 1a: versión completa (con p_cta_cte / p_stock)
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.resolver_comprobante(
  p_id      integer,
  p_accion  text,
  p_nota    text    DEFAULT NULL,
  p_cta_cte boolean DEFAULT NULL,
  p_stock   boolean DEFAULT NULL
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
declare
  v_user   text;
  v_estado text;
  v_prov   integer;
  v_total  numeric;
  v_num    text;
  v_fecha  date;
  v_saldo  numeric;
  v_nuevo  numeric;
  v_imputa boolean;
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  if p_accion not in ('APROBAR','REVISAR') then raise exception 'Accion invalida'; end if;

  select estado, id_proveedor, total_comprobante, numero_comprobante, fecha_comprobante,
         coalesce(p_cta_cte, imputa_cta_cte, true)
    into v_estado, v_prov, v_total, v_num, v_fecha, v_imputa
    from comprobantes_compra
   where id_comprobante = p_id
   for update;

  if not found then raise exception 'Comprobante inexistente'; end if;
  if v_estado not in ('CARGADO','REVISAR') then
    raise exception 'El comprobante ya esta en estado %', v_estado;
  end if;

  select coalesce(nombre, auth.uid()::text) into v_user from perfiles where id = auth.uid();

  update comprobantes_compra
     set estado           = case when p_accion = 'APROBAR' then 'APROBADO' else 'REVISAR' end,
         nota_revision    = nullif(trim(coalesce(p_nota, '')), ''),
         imputa_cta_cte   = coalesce(p_cta_cte, imputa_cta_cte),
         imputa_stock     = coalesce(p_stock, imputa_stock),
         aprobado_por     = case when p_accion = 'APROBAR' then v_user else aprobado_por end,
         fecha_aprobacion = case when p_accion = 'APROBAR' then now() else fecha_aprobacion end
   where id_comprobante = p_id;

  -- Impactar CC solo al aprobar, si corresponde y no fue registrado antes
  if p_accion = 'APROBAR' and v_imputa then
    if not exists (
      select 1 from movimientos_cuenta_proveedor
       where id_proveedor = v_prov
         and referencia_id = v_num
         and tipo = 'DEBITO'
    ) then
      select coalesce(
        (select saldo_resultante from movimientos_cuenta_proveedor
          where id_proveedor = v_prov
          order by fecha_registro desc, id_movimiento_cc desc
          limit 1),
        0
      ) into v_saldo;
      v_nuevo := v_saldo + v_total;

      insert into movimientos_cuenta_proveedor
        (id_proveedor, tipo, concepto, referencia_id, importe, saldo_resultante,
         usuario_responsable, fecha_operacion, fecha_registro)
      values
        (v_prov, 'DEBITO', 'Factura ' || v_num, v_num, v_total, v_nuevo,
         v_user, v_fecha, now());

      insert into cuentas_proveedor (id_proveedor, saldo_deuda, fecha_actualizacion)
      values (v_prov, v_nuevo, now())
      on conflict (id_proveedor) do update
        set saldo_deuda        = v_nuevo,
            fecha_actualizacion = now();

      update comprobantes_compra
         set cta_cte_aplicada_at = now()
       where id_comprobante = p_id;
    end if;
  end if;

  return case when p_accion = 'APROBAR' then 'APROBADO' else 'REVISAR' end;
end;
$$;

-- ----------------------------------------------------------------
-- PARTE 1b: versión corta retrocompatible — delega en la completa
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.resolver_comprobante(
  p_id     integer,
  p_accion text,
  p_nota   text DEFAULT NULL
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
begin
  return public.resolver_comprobante(p_id, p_accion, p_nota, null, null);
end;
$$;

-- ----------------------------------------------------------------
-- PARTE 2: Backfill — comprobantes APROBADOS sin movimiento CC
-- Ordena por fecha ASC para que el saldo_resultante acumule bien
-- ----------------------------------------------------------------
DO $$
declare
  r      record;
  v_saldo numeric;
  v_nuevo numeric;
begin
  for r in
    select c.id_comprobante, c.id_proveedor, c.total_comprobante,
           c.numero_comprobante, c.fecha_comprobante,
           coalesce(c.aprobado_por, 'backfill-20261030') as v_user
    from comprobantes_compra c
    where c.estado = 'APROBADO'
      and c.imputa_cta_cte = true
      and c.cta_cte_aplicada_at is null
      and not exists (
        select 1 from movimientos_cuenta_proveedor m
         where m.id_proveedor = c.id_proveedor
           and m.referencia_id = c.numero_comprobante
           and m.tipo = 'DEBITO'
      )
    order by c.fecha_comprobante asc, c.id_comprobante asc
  loop
    select coalesce(
      (select saldo_resultante from movimientos_cuenta_proveedor
        where id_proveedor = r.id_proveedor
        order by fecha_registro desc, id_movimiento_cc desc
        limit 1),
      0
    ) into v_saldo;
    v_nuevo := v_saldo + r.total_comprobante;

    insert into movimientos_cuenta_proveedor
      (id_proveedor, tipo, concepto, referencia_id, importe, saldo_resultante,
       usuario_responsable, fecha_operacion, fecha_registro)
    values
      (r.id_proveedor, 'DEBITO', 'Factura ' || r.numero_comprobante,
       r.numero_comprobante, r.total_comprobante, v_nuevo,
       r.v_user, r.fecha_comprobante, now());

    -- Resync saldo en cuentas_proveedor desde el último movimiento
    insert into cuentas_proveedor (id_proveedor, saldo_deuda, fecha_actualizacion)
    values (r.id_proveedor, v_nuevo, now())
    on conflict (id_proveedor) do update
      set saldo_deuda = (
            select coalesce(saldo_resultante, 0)
            from movimientos_cuenta_proveedor
            where id_proveedor = r.id_proveedor
            order by fecha_registro desc, id_movimiento_cc desc
            limit 1
          ),
          fecha_actualizacion = now();

    update comprobantes_compra
       set cta_cte_aplicada_at = now()
     where id_comprobante = r.id_comprobante;
  end loop;
end;
$$;
