-- Paso A (Ly 29/12 09:55 "Borrarlas"): orden e ícono de las secciones. No borra nada.
alter table public.panel_seccion add column if not exists orden int, add column if not exists icono text;
update public.panel_seccion s set orden = x.n * 10 from (select clave, row_number() over (order by creado_at, clave) n from public.panel_seccion) x where x.clave = s.clave and s.orden is null;

create or replace function public.panel_secciones() returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('k',clave,'n',nombre,'padre',padre,'i',icono) order by coalesce(orden,100000), creado_at, clave), '[]'::jsonb) from public.panel_seccion;
$f$;

create or replace function public.panel_seccion_orden(p_clave text, p_dir int) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_user text := public.panel_quien(); s record; o record;
begin
  if public.panel_perfil() <> 'absoluta' then raise exception 'Solo Ly puede ordenar secciones'; end if;
  if p_dir not in (-1, 1) then raise exception 'Dirección inválida'; end if;
  select * into s from public.panel_seccion where clave = p_clave for update;
  if not found then raise exception 'La sección ya no existe'; end if;
  if p_dir < 0 then
    select * into o from public.panel_seccion where padre is not distinct from s.padre and clave <> s.clave and (coalesce(orden,100000), creado_at, clave) < (coalesce(s.orden,100000), s.creado_at, s.clave) order by coalesce(orden,100000) desc, creado_at desc, clave desc limit 1 for update;
  else
    select * into o from public.panel_seccion where padre is not distinct from s.padre and clave <> s.clave and (coalesce(orden,100000), creado_at, clave) > (coalesce(s.orden,100000), s.creado_at, s.clave) order by coalesce(orden,100000), creado_at, clave limit 1 for update;
  end if;
  if not found then raise exception 'Ya está en esa punta'; end if;
  update public.panel_seccion set orden = o.orden where clave = s.clave;
  update public.panel_seccion set orden = s.orden where clave = o.clave;
  if s.orden = o.orden then update public.panel_seccion set orden = orden + p_dir where clave = s.clave; end if;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('PRODUCTOS','ORDEN_SECCION','Sección '||s.nombre||' '||case when p_dir<0 then 'sube arriba de ' else 'baja abajo de ' end||o.nombre||' (panel)', v_user);
  return jsonb_build_object('k',p_clave,'con',o.clave);
end $f$;

create or replace function public.panel_seccion_icono(p_clave text, p_icono text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_user text := public.panel_quien(); v_i text := nullif(btrim(coalesce(p_icono,'')),''); s record;
begin
  if public.panel_perfil() <> 'absoluta' then raise exception 'Solo Ly puede cambiar íconos'; end if;
  if v_i is not null and char_length(v_i) > 8 then raise exception 'Ícono inválido'; end if;
  select * into s from public.panel_seccion where clave = p_clave for update;
  if not found then raise exception 'La sección ya no existe'; end if;
  update public.panel_seccion set icono = v_i where clave = p_clave;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('PRODUCTOS','ICONO_SECCION','Sección '||s.nombre||': ícono '||coalesce(s.icono,'(ninguno)')||' -> '||coalesce(v_i,'(ninguno)')||' (panel)', v_user);
  return jsonb_build_object('k',p_clave,'i',v_i);
end $f$;

revoke all on function public.panel_seccion_orden(text,int), public.panel_seccion_icono(text,text) from public, anon;
grant execute on function public.panel_seccion_orden(text,int), public.panel_seccion_icono(text,text) to authenticated, service_role;

create or replace function public.panel_seccion_crear(p_nombre text, p_padre text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_user text := public.panel_quien(); v_nom text := btrim(regexp_replace(coalesce(p_nombre,''),'\s+',' ','g'));
  v_padre text := nullif(btrim(coalesce(p_padre,'')),''); v_base text; v_k text; v_o int; v_sin int;
begin
  if public.panel_perfil() <> 'absoluta' then raise exception 'Solo Ly puede crear secciones'; end if;
  if length(v_nom) < 2 or length(v_nom) > 40 then raise exception 'El nombre tiene que tener entre 2 y 40 letras'; end if;
  if v_padre is not null and (v_padre not in ('alimentos','accesorios') or not exists (select 1 from public.panel_seccion where clave = v_padre and padre is null)) then raise exception 'Sección madre inválida'; end if;
  if exists (select 1 from public.panel_seccion s where lower(s.nombre) = lower(v_nom) and s.padre is not distinct from v_padre) then raise exception 'Ya existe una sección con ese nombre'; end if;
  v_base := btrim(regexp_replace(lower(translate(v_nom,'ÁÉÍÓÚÜÑáéíóúüñ','AEIOUUNaeiouun')),'[^a-z0-9]+','-','g'),'-');
  if v_base = '' then raise exception 'Nombre inválido'; end if;
  v_k := left(v_base, 30) || case when v_padre is null then '' else '-'||v_padre end;
  if v_padre is null and v_k ~ '-(alimentos|accesorios)$' then v_k := v_k || '-s'; end if;
  if v_k in ('fraccionados','todas','sin-seccion') or exists (select 1 from public.panel_seccion where clave = v_k) then raise exception 'Ya existe una sección con ese nombre'; end if;
  select coalesce(max(orden),0) + 10 into v_o from public.panel_seccion;
  select orden into v_sin from public.panel_seccion where clave = 'sin-seccion';
  if v_sin is not null and v_sin = v_o - 10 then update public.panel_seccion set orden = v_o where clave = 'sin-seccion'; v_o := v_sin; end if;
  insert into public.panel_seccion(clave, nombre, padre, creado_por, orden) values (v_k, v_nom, v_padre, v_user, v_o);
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('PRODUCTOS','CREAR_SECCION','Sección nueva: '||v_nom||coalesce(' (dentro de '||v_padre||')','')||' clave '||v_k||' (panel)', v_user);
  return jsonb_build_object('k',v_k,'n',v_nom,'padre',v_padre);
end $f$;
