-- Ly 29/12 16:50 "Secciones, arrastrar": mover una sección a un lugar (0 = primera) entre sus hermanas, en un solo paso.
create or replace function public.panel_seccion_mover(p_clave text, p_pos integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare v_user text := public.panel_quien(); s record; v_lista text[]; v_ant int; v_n int; i int;
begin
  if public.panel_perfil() <> 'absoluta' then raise exception 'Solo Ly puede ordenar secciones'; end if;
  select * into s from public.panel_seccion where clave = p_clave for update;
  if not found then raise exception 'La sección ya no existe'; end if;
  perform 1 from public.panel_seccion where padre is not distinct from s.padre for update;
  select array_agg(clave order by coalesce(orden,100000), creado_at, clave) into v_lista
    from public.panel_seccion where padre is not distinct from s.padre;
  v_n := array_length(v_lista,1);
  if p_pos is null or p_pos < 0 or p_pos >= v_n then raise exception 'Lugar inválido'; end if;
  v_ant := array_position(v_lista, p_clave) - 1;
  if v_ant = p_pos then raise exception 'Ya está en ese lugar'; end if;
  v_lista := array_remove(v_lista, p_clave);
  v_lista := v_lista[1:p_pos] || p_clave || v_lista[p_pos+1:v_n];
  for i in 1..v_n loop
    update public.panel_seccion set orden = i*10 where clave = v_lista[i] and orden is distinct from i*10;
  end loop;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('PRODUCTOS','ORDEN_SECCION','Sección '||s.nombre||' pasa del lugar '||(v_ant+1)||' al '||(p_pos+1)||' (panel, arrastrando)', v_user);
  return jsonb_build_object('k',p_clave,'de',v_ant,'a',p_pos);
end $function$;
revoke all on function public.panel_seccion_mover(text,integer) from public, anon;
grant execute on function public.panel_seccion_mover(text,integer) to authenticated, service_role;
