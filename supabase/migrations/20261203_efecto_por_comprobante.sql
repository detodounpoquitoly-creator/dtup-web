-- Efecto editable por comprobante (Ly): un comprobante puntual puede tener un efecto distinto al de la regla
-- del proveedor + tipo, sin cambiar la regla. null = manda la regla.
-- Las funciones se modifican sobre su definición vigente: si no está el texto esperado, no se aplica nada.

begin;

alter table public.comprobantes_compra add column if not exists efecto_cta_cte text check (efecto_cta_cte in ('suma', 'resta', 'sin_accion'));
alter table public.comprobantes_compra add column if not exists efecto_stock text check (efecto_stock in ('suma', 'resta', 'sin_accion'));
alter table public.comprobantes_compra add column if not exists efecto_costo text check (efecto_costo in ('suma', 'sin_accion'));

-- Signo de cuenta corriente de un comprobante: su efecto propio y, si no tiene, la regla.
create or replace function public.signo_cta_cte_efectivo(p_efecto text, p_id_proveedor integer, p_tipo text)
returns smallint language sql stable set search_path to 'public' as $$
  select case p_efecto when 'suma' then 1 when 'resta' then -1 when 'sin_accion' then 0
         else public.signo_cta_cte_comprobante(p_id_proveedor, p_tipo) end::smallint
$$;

do $m$
declare
  p record; v_def text;
begin
  for p in select * from (values
    ('aprobar_comprobante',
     $a$if not v_regla then v_cta := 'sin_accion'; v_stk := 'sin_accion'; v_cto := 'sin_accion'; end if;$a$,
     $b$if not v_regla then v_cta := 'sin_accion'; v_stk := 'sin_accion'; v_cto := 'sin_accion'; end if;
  v_cta := coalesce(c.efecto_cta_cte, v_cta);
  v_stk := coalesce(c.efecto_stock, v_stk);
  v_cto := coalesce(c.efecto_costo, v_cto);$b$),
    ('aplicar_cta_cte',
     $a$public.signo_cta_cte_comprobante(r.id_proveedor, r.tipo_comprobante)$a$,
     $b$public.signo_cta_cte_efectivo(r.efecto_cta_cte, r.id_proveedor, r.tipo_comprobante)$b$),
    ('editar_comprobante_aprobado',
     $a$public.signo_cta_cte_comprobante(n.id_proveedor, n.tipo_comprobante)$a$,
     $b$public.signo_cta_cte_efectivo(c.efecto_cta_cte, n.id_proveedor, n.tipo_comprobante)$b$)
  ) as t(funcion, antes, despues)
  loop
    select replace(pg_get_functiondef(oid), chr(13), '') into strict v_def
      from pg_proc where proname = p.funcion and pronamespace = 'public'::regnamespace;
    continue when position(replace(p.despues, chr(13), '') in v_def) > 0; -- ya aplicada
    if position(p.antes in v_def) = 0 then
      raise exception 'La función % no es la esperada: no se aplicó nada', p.funcion;
    end if;
    execute replace(v_def, p.antes, replace(p.despues, chr(13), ''));
  end loop;
end $m$;

-- Al cambiar proveedor o tipo en un comprobante sin efectos aplicados, vuelve a mandar la regla.
create or replace function public.calc_imputa_cta_cte()
 returns trigger
 language plpgsql
 set search_path to 'public', 'extensions', 'pg_temp'
as $function$
declare rg record;
begin
  if tg_op = 'UPDATE'
     and new.tipo_comprobante is not distinct from old.tipo_comprobante
     and new.id_proveedor is not distinct from old.id_proveedor then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.estado <> 'APROBADO' and old.cta_cte_aplicada_at is null then
    new.efecto_cta_cte := null;
    new.efecto_stock := null;
    new.efecto_costo := null;
  end if;
  select accion_cta_cte, accion_stock, accion_costo into rg
    from regla_impacto_proveedor
   where id_proveedor = new.id_proveedor and tipo_comprobante = new.tipo_comprobante;
  new.imputa_cta_cte := coalesce(new.efecto_cta_cte, rg.accion_cta_cte, 'sin_accion') <> 'sin_accion';
  new.imputa_stock   := coalesce(new.efecto_stock,   rg.accion_stock,   'sin_accion') <> 'sin_accion';
  new.imputa_costo   := coalesce(new.efecto_costo,   rg.accion_costo,   'sin_accion') <> 'sin_accion';
  return new;
end $function$;

notify pgrst, 'reload schema';

commit;
