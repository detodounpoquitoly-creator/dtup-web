-- Ly 22/12: bloc de notas privado que ven solo Ly y su hermana Sole. Perfil nuevo "familia": ve solo esa hoja.
-- No cambia nada de lo que ya funciona para Ly, Dylan y Noelia.

alter table public.panel_perfiles drop constraint if exists panel_perfiles_perfil_check;
alter table public.panel_perfiles add constraint panel_perfiles_perfil_check check (perfil = any (array['absoluta','administrador','vendedor_a','vendedor_b','familia']));
alter table public.panel_perfiles add column if not exists avatar text;

-- Secciones del perfil familia: solo las notas privadas.
do $m$
declare d text := pg_get_functiondef('public.panel_secciones_def(text)'::regprocedure); n text;
begin
  n := replace(d, $x$when 'vendedor_a' then$x$, $x$when 'familia' then array['privadas']
    when 'vendedor_a' then$x$);
  if n = d then raise exception 'secciones_def'; end if;
  execute n;
end $m$;

-- El perfil familia no entra a ventas, productos ni a las notas del negocio.
do $m$
declare f text; d text; n text;
begin
  foreach f in array array['public.panel_vender_datos()'] loop
    d := pg_get_functiondef(f::regprocedure);
    n := replace(d, $x$if v is null then raise exception 'sin acceso'; end if;$x$, $x$if v is null or v = 'familia' then raise exception 'sin acceso'; end if;$x$);
    if n = d then raise exception 'no cambió %', f; end if; execute n;
  end loop;
  foreach f in array array['public.panel_ventas(boolean)','public.panel_estado_venta(integer,text)','public.panel_crear_venta(text,integer,jsonb,integer)'] loop
    d := pg_get_functiondef(f::regprocedure);
    n := replace(d, $x$if v_perfil is null then raise exception 'sin acceso'; end if;$x$, $x$if v_perfil is null or v_perfil = 'familia' then raise exception 'sin acceso'; end if;$x$);
    if n = d then raise exception 'no cambió %', f; end if; execute n;
  end loop;
end $m$;

-- Notas del negocio: el perfil familia no las ve ni aparece en "Avisar a".
create or replace function public.panel_notas_yo() returns text language sql stable security definer set search_path to '' as $f$
  select lower(p.email) from public.panel_perfiles p where lower(p.email) = lower(coalesce(auth.jwt()->>'email','')) and p.perfil <> 'familia';
$f$;
do $m$
declare d text := pg_get_functiondef('public.panel_notas_personas()'::regprocedure); n text;
begin
  n := replace(d, $x$left join public.perfiles pf on pf.id = u.id), '[]'::jsonb),$x$, $x$left join public.perfiles pf on pf.id = u.id where pp.perfil <> 'familia'), '[]'::jsonb),$x$);
  if n = d then raise exception 'notas_personas'; end if;
  execute n;
end $m$;

-- Foto de perfil (avatar) en panel_yo.
do $m$
declare d text := pg_get_functiondef('public.panel_yo()'::regprocedure); n text;
begin
  n := replace(d, $x$'secciones', to_jsonb(public.panel_mis_secciones()),$x$, $x$'secciones', to_jsonb(public.panel_mis_secciones()), 'avatar', (select p.avatar from public.panel_perfiles p where lower(p.email) = lower(coalesce(auth.jwt()->>'email',''))),$x$);
  if n = d then raise exception 'panel_yo'; end if;
  execute n;
end $m$;

-- Notas privadas: solo perfil absoluta (Ly) y familia (Sole).
create table if not exists public.panel_privadas (
  id bigserial primary key,
  nombre text not null default 'Sin título',
  contenido text not null default '',
  color text check (color in ('','amarillo','celeste','verde','rosa','naranja','violeta','gris')),
  hecha boolean not null default false,
  creado_por text not null,
  editado_por text,
  fecha_creacion timestamptz not null default now(),
  fecha_edicion timestamptz not null default now()
);
alter table public.panel_privadas enable row level security;
revoke all on table public.panel_privadas from anon, authenticated;
revoke all on sequence public.panel_privadas_id_seq from anon, authenticated;

create or replace function public.panel_privadas_yo() returns text language sql stable security definer set search_path to '' as $f$
  select lower(p.email) from public.panel_perfiles p where lower(p.email) = lower(coalesce(auth.jwt()->>'email','')) and p.perfil in ('absoluta','familia');
$f$;
create or replace function public.panel_privada_json(n public.panel_privadas) returns jsonb language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object('id', n.id, 'nombre', n.nombre, 'contenido', n.contenido, 'color', coalesce(n.color,''), 'hecha', n.hecha, 'editada', n.fecha_edicion,
    'por', coalesce((select nullif(trim(pf.nombre),'') from public.perfiles pf join auth.users u on u.id = pf.id where lower(u.email) = coalesce(n.editado_por, n.creado_por)), coalesce(n.editado_por, n.creado_por)));
$f$;
create or replace function public.panel_privadas_lista() returns jsonb language plpgsql stable security definer set search_path to '' as $f$
begin
  if public.panel_privadas_yo() is null then raise exception 'sin acceso'; end if;
  return jsonb_build_object(
    'notas', coalesce((select jsonb_agg(public.panel_privada_json(n) order by n.fecha_edicion desc) from public.panel_privadas n), '[]'::jsonb),
    'sig', (array['amarillo','celeste','verde','rosa','naranja','violeta','gris'])[((select count(*) from public.panel_privadas) % 7) + 1]);
end $f$;
create or replace function public.panel_privada_guardar(p_id bigint, p_nombre text, p_contenido text, p_color text) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare yo text := public.panel_privadas_yo(); r public.panel_privadas; nom text := coalesce(nullif(trim(p_nombre),''), 'Sin título');
begin
  if yo is null then raise exception 'sin acceso'; end if;
  if length(nom) > 200 or length(coalesce(p_contenido,'')) > 20000 then raise exception 'La nota es demasiado larga'; end if;
  if p_color is not null and p_color not in ('','amarillo','celeste','verde','rosa','naranja','violeta','gris') then raise exception 'Color inválido'; end if;
  if p_id is null then
    insert into public.panel_privadas (nombre, contenido, color, creado_por)
    values (nom, coalesce(p_contenido,''), coalesce(p_color, (array['amarillo','celeste','verde','rosa','naranja','violeta','gris'])[((select count(*) from public.panel_privadas) % 7) + 1]), yo)
    returning * into r;
  else
    update public.panel_privadas set nombre = nom, contenido = coalesce(p_contenido,''), color = coalesce(p_color, color), editado_por = yo, fecha_edicion = now() where id = p_id returning * into r;
    if not found then raise exception 'La nota ya no existe'; end if;
  end if;
  return public.panel_privada_json(r);
end $f$;
create or replace function public.panel_privada_borrar(p_id bigint) returns jsonb language plpgsql security definer set search_path to '' as $f$
begin
  if public.panel_privadas_yo() is null then raise exception 'sin acceso'; end if;
  delete from public.panel_privadas where id = p_id;
  if not found then raise exception 'La nota ya no existe'; end if;
  return jsonb_build_object('ok', true);
end $f$;
create or replace function public.panel_privada_hecha(p_id bigint, p_hecha boolean) returns jsonb language plpgsql security definer set search_path to '' as $f$
begin
  if public.panel_privadas_yo() is null then raise exception 'sin acceso'; end if;
  if p_hecha is null then raise exception 'Falta el dato'; end if;
  update public.panel_privadas set hecha = p_hecha where id = p_id;
  if not found then raise exception 'La nota ya no existe'; end if;
  return jsonb_build_object('id', p_id, 'hecha', p_hecha);
end $f$;
revoke all on function public.panel_privadas_yo() from public, anon;
revoke all on function public.panel_privada_json(public.panel_privadas) from public, anon, authenticated;
revoke all on function public.panel_privadas_lista() from public, anon;
revoke all on function public.panel_privada_guardar(bigint, text, text, text) from public, anon;
revoke all on function public.panel_privada_borrar(bigint) from public, anon;
revoke all on function public.panel_privada_hecha(bigint, boolean) from public, anon;
grant execute on function public.panel_privadas_yo() to authenticated;
grant execute on function public.panel_privadas_lista() to authenticated;
grant execute on function public.panel_privada_guardar(bigint, text, text, text) to authenticated;
grant execute on function public.panel_privada_borrar(bigint) to authenticated;
grant execute on function public.panel_privada_hecha(bigint, boolean) to authenticated;

-- Sole (pedido de Ly 22/12): perfil familia, con la foto que eligió Ly. Entra cuando cree su cuenta con este mail.
insert into public.panel_perfiles (email, perfil, avatar) values ('mariasoledadpino@hotmail.com', 'familia', '__AVATAR__')
on conflict (email) do update set perfil = 'familia', avatar = excluded.avatar;
