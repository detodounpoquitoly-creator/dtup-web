-- Stock rápido (Ly 21/12): marcar un producto como "desactivado por duplicado" sin borrarlo.
-- Queda quién y cuándo; se revierte con Reactivar. No cambia stock, precios ni ventas.
insert into public.panel_respaldo_funciones(nombre, def, fecha)
select 'panel_vender_datos (antes de duplicados)', pg_get_functiondef('public.panel_vender_datos'::regproc), now();

create table if not exists public.panel_duplicado (
  id_producto integer primary key references public.productos(id_producto),
  marcado_por text not null,
  marcado_at timestamptz not null default now()
);
alter table public.panel_duplicado enable row level security;
revoke all on public.panel_duplicado from anon, authenticated;

create or replace function public.panel_producto_duplicado(p_id integer, p_marcar boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare v_user text := public.panel_quien(); v_nom text; r record;
begin
  if not public.panel_puede('stock') then raise exception 'sin acceso'; end if;
  if not exists (select 1 from public.productos where id_producto = p_id) then raise exception 'Producto inexistente'; end if;
  if p_marcar then
    insert into public.panel_duplicado(id_producto, marcado_por, marcado_at) values (p_id, v_user, now())
    on conflict (id_producto) do nothing;
  else
    delete from public.panel_duplicado where id_producto = p_id;
  end if;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('PRODUCTOS', case when p_marcar then 'MARCAR_DUPLICADO' else 'QUITAR_DUPLICADO' end,
          'Producto '||p_id||(case when p_marcar then ': desactivado por duplicado' else ': reactivado (no es duplicado)' end)||' (panel)', v_user);
  select d.marcado_at, d.marcado_por into r from public.panel_duplicado d where d.id_producto = p_id;
  if r.marcado_por is not null then
    select coalesce((select nullif(trim(pf.nombre),'') from auth.users au join public.perfiles pf on pf.id = au.id
                     where lower(au.email) = lower(r.marcado_por) limit 1), r.marcado_por) into v_nom;
  end if;
  return jsonb_build_object('id', p_id, 'dup', r.marcado_por is not null,
    'df', case when r.marcado_por is not null then r.marcado_at end, 'du', v_nom);
end $function$;
revoke all on function public.panel_producto_duplicado(integer, boolean) from public, anon;
grant execute on function public.panel_producto_duplicado(integer, boolean) to authenticated;

-- La lista del panel trae la marca (dup), cuándo (df) y quién (du).
do $do$
declare d text := pg_get_functiondef('public.panel_vender_datos'::regproc); a text; b text;
begin
  a := $a$'uf', um.f, 'uu', um.u)$a$;
  b := $a$'uf', um.f, 'uu', um.u, 'dup', dd.id_producto is not null, 'df', dd.marcado_at,
        'du', case when dd.id_producto is not null then coalesce((select nullif(trim(pf.nombre),'') from auth.users au join public.perfiles pf on pf.id = au.id
                     where lower(au.email) = lower(dd.marcado_por) limit 1), dd.marcado_por) end)$a$;
  if position(a in d) = 0 then raise exception 'no encontré los campos'; end if;
  d := replace(d, a, b);
  a := $a$where p.estado = 'ACTIVO' and coalesce(p.es_insumo,false) = false), '[]'::jsonb),$a$;
  if position(a in d) = 0 then raise exception 'no encontré el where'; end if;
  d := replace(d, a, 'left join public.panel_duplicado dd on dd.id_producto = p.id_producto ' || a);
  execute d;
end $do$;
