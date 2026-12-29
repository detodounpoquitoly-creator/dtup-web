-- Secciones fijas a la base (Ly 29/12 09:42 "1") + editar y borrar secciones.
insert into public.panel_seccion(clave,nombre,padre,creado_por,creado_at)
select x.k,x.n,x.p,'sistema (secciones fijas)',timestamptz '2026-12-01 00:00:00-03' + (x.o||' minutes')::interval
from (values
 (1,'alimentos','Alimentos balanceados',null),(2,'perros-alimentos','Perros','alimentos'),(3,'cachorros-alimentos','Cachorros','alimentos'),
 (4,'gatos-alimentos','Gatos','alimentos'),(5,'gatitos-alimentos','Gatitos','alimentos'),(6,'otros-alimentos','Otros animales','alimentos'),
 (7,'accesorios','Accesorios para mascotas',null),(8,'perros-accesorios','Perros','accesorios'),(9,'gatos-accesorios','Gatos','accesorios'),
 (10,'otros-accesorios','Otros animales','accesorios'),(11,'hogar','Artículos de limpieza',null),(12,'limp-sueltos','Limp. Sueltos',null),
 (13,'jardin','Artículos para el jardín',null),(14,'pileta','Artículos para pileta',null),(15,'saphirus','Saphirus',null),(16,'walker','Walker',null)
) as x(o,k,n,p)
on conflict (clave) do nothing;

create or replace function public.panel_secciones() returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('k',clave,'n',nombre,'padre',padre) order by creado_at, clave), '[]'::jsonb) from public.panel_seccion;
$f$;

create or replace function public.panel_seccion_crear(p_nombre text, p_padre text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_user text := public.panel_quien(); v_nom text := btrim(regexp_replace(coalesce(p_nombre,''),'\s+',' ','g'));
  v_padre text := nullif(btrim(coalesce(p_padre,'')),''); v_base text; v_k text;
begin
  if public.panel_perfil() <> 'absoluta' then raise exception 'Solo Ly puede crear secciones'; end if;
  if length(v_nom) < 2 or length(v_nom) > 40 then raise exception 'El nombre tiene que tener entre 2 y 40 letras'; end if;
  if v_padre is not null and (v_padre not in ('alimentos','accesorios') or not exists (select 1 from public.panel_seccion where clave = v_padre and padre is null)) then raise exception 'Sección madre inválida'; end if;
  if exists (select 1 from public.panel_seccion s where lower(s.nombre) = lower(v_nom) and s.padre is not distinct from v_padre) then raise exception 'Ya existe una sección con ese nombre'; end if;
  v_base := btrim(regexp_replace(lower(translate(v_nom,'ÁÉÍÓÚÜÑáéíóúüñ','AEIOUUNaeiouun')),'[^a-z0-9]+','-','g'),'-');
  if v_base = '' then raise exception 'Nombre inválido'; end if;
  v_k := left(v_base, 30) || case when v_padre is null then '' else '-'||v_padre end;
  if v_padre is null and v_k ~ '-(alimentos|accesorios)$' then v_k := v_k || '-s'; end if;
  if v_k in ('fraccionados','todas') or exists (select 1 from public.panel_seccion where clave = v_k) then raise exception 'Ya existe una sección con ese nombre'; end if;
  insert into public.panel_seccion(clave, nombre, padre, creado_por) values (v_k, v_nom, v_padre, v_user);
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('PRODUCTOS','CREAR_SECCION','Sección nueva: '||v_nom||coalesce(' (dentro de '||v_padre||')','')||' clave '||v_k||' (panel)', v_user);
  return jsonb_build_object('k',v_k,'n',v_nom,'padre',v_padre);
end $f$;

create or replace function public.panel_seccion_editar(p_clave text, p_nombre text, p_padre text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_user text := public.panel_quien(); v_nom text := btrim(regexp_replace(coalesce(p_nombre,''),'\s+',' ','g'));
  v_padre text := nullif(btrim(coalesce(p_padre,'')),''); s record;
begin
  if public.panel_perfil() <> 'absoluta' then raise exception 'Solo Ly puede cambiar secciones'; end if;
  select * into s from public.panel_seccion where clave = p_clave for update;
  if not found then raise exception 'La sección ya no existe'; end if;
  if length(v_nom) < 2 or length(v_nom) > 40 then raise exception 'El nombre tiene que tener entre 2 y 40 letras'; end if;
  if v_padre is not null then
    if v_padre not in ('alimentos','accesorios') or v_padre = p_clave or not exists (select 1 from public.panel_seccion where clave = v_padre and padre is null) then raise exception 'Sección madre inválida'; end if;
    if exists (select 1 from public.panel_seccion where padre = p_clave) then raise exception 'Esta sección tiene subsecciones: no puede ir dentro de otra'; end if;
  end if;
  if exists (select 1 from public.panel_seccion where clave <> p_clave and lower(nombre) = lower(v_nom) and padre is not distinct from v_padre) then raise exception 'Ya existe una sección con ese nombre'; end if;
  if s.nombre = v_nom and s.padre is not distinct from v_padre then return jsonb_build_object('k',p_clave,'n',v_nom,'padre',v_padre,'sin_cambio',true); end if;
  update public.panel_seccion set nombre = v_nom, padre = v_padre where clave = p_clave;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('PRODUCTOS','EDITAR_SECCION','Sección '||p_clave||': '||s.nombre||coalesce(' (dentro de '||s.padre||')',' (principal)')||' -> '||v_nom||coalesce(' (dentro de '||v_padre||')',' (principal)')||' (panel)', v_user);
  return jsonb_build_object('k',p_clave,'n',v_nom,'padre',v_padre);
end $f$;

create or replace function public.panel_seccion_borrar(p_clave text, p_destino text, p_ids bigint[]) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_user text := public.panel_quien(); v_dest text := nullif(btrim(coalesce(p_destino,'')),''); s record; r record; n int := 0;
begin
  if public.panel_perfil() <> 'absoluta' then raise exception 'Solo Ly puede borrar secciones'; end if;
  select * into s from public.panel_seccion where clave = p_clave for update;
  if not found then raise exception 'La sección ya no existe'; end if;
  if exists (select 1 from public.panel_seccion where padre = p_clave) then raise exception 'Primero borrá o mové sus subsecciones'; end if;
  if v_dest is not null and (v_dest = p_clave or not exists (select 1 from public.panel_seccion where clave = v_dest)) then raise exception 'Sección de destino inválida'; end if;
  if coalesce(array_length(p_ids,1),0) > 5000 then raise exception 'Demasiados productos'; end if;
  for r in select id_producto, seccion from public.productos
           where seccion = p_clave or (v_dest is not null and id_producto = any(coalesce(p_ids,'{}'::bigint[]))) for update loop
    if r.seccion is distinct from v_dest then
      update public.productos set seccion = v_dest, fecha_actualizacion = now() where id_producto = r.id_producto;
      insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
      values ('PRODUCTOS','CAMBIAR_SECCION','Producto '||r.id_producto||': '||coalesce(r.seccion,'automática')||' -> '||coalesce(v_dest,'automática')||' (al borrar la sección '||s.nombre||', panel)', v_user);
      n := n + 1;
    end if;
  end loop;
  delete from public.panel_seccion where clave = p_clave;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('PRODUCTOS','BORRAR_SECCION','Sección borrada: '||s.nombre||' ('||p_clave||'). '||n||' productos pasan a '||coalesce(v_dest,'automática')||' (panel)', v_user);
  return jsonb_build_object('k',p_clave,'movidos',n,'destino',v_dest);
end $f$;

do $d$ declare d text; d2 text; begin
  d := pg_get_functiondef('public.panel_editar_producto'::regproc);
  d2 := regexp_replace(d, 'v_val not in \(''alimentos''[^)]*\) and not exists', 'not exists');
  if d2 = d then raise exception 'panel_editar_producto: no se encontró la lista fija'; end if;
  execute d2;
end $d$;

revoke all on function public.panel_seccion_editar(text,text,text), public.panel_seccion_borrar(text,text,bigint[]) from public, anon;
grant execute on function public.panel_seccion_editar(text,text,text), public.panel_seccion_borrar(text,text,bigint[]) to authenticated, service_role;
