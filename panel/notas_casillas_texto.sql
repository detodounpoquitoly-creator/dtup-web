-- Ly 29/12 ("Sí, dentro del texto"): las casillas para tildar van dentro del texto de la nota (☐ sin tildar, ☑ tildada), en Notas y Notas privadas.
-- 1) Se deshace la lista aparte de Notas privadas que se agregó hace un rato (quedó sin uso: estaba vacía).
create or replace function public.panel_privada_json(n public.panel_privadas)
 returns jsonb language sql stable security definer set search_path to ''
as $function$
  select jsonb_build_object('id', n.id, 'nombre', n.nombre, 'contenido', n.contenido, 'color', coalesce(n.color,''), 'hecha', n.hecha, 'editada', n.fecha_edicion,
    'por', coalesce((select nullif(trim(pf.nombre),'') from public.perfiles pf join auth.users u on u.id = pf.id where lower(u.email) = coalesce(n.editado_por, n.creado_por)), coalesce(n.editado_por, n.creado_por)));
$function$;
drop function if exists public.panel_privada_lista(bigint, jsonb);
alter table public.panel_privadas drop column if exists lista;

-- 2) Respaldo de las listas de Notas y paso de cada ítem al texto de su nota, con su tilde.
create table if not exists public.respaldo_notas_lista_20261229 as
  select id, contenido, lista, now() as respaldado from public.panel_notas where jsonb_array_length(coalesce(lista,'[]'::jsonb)) > 0;
alter table public.respaldo_notas_lista_20261229 enable row level security;
update public.panel_notas n set
  contenido = case when trim(coalesce(n.contenido,'')) = '' then '' else rtrim(n.contenido, E'\n') || E'\n' end
    || (select string_agg(case when coalesce((e->>'ok')::boolean,false) then '☑ ' else '☐ ' end || (e->>'t'), E'\n' order by o) from jsonb_array_elements(n.lista) with ordinality x(e,o)),
  lista = '[]'::jsonb
where jsonb_array_length(coalesce(n.lista,'[]'::jsonb)) > 0;

-- 3) Tildar una casilla desde la tarjeta, sin abrir la nota. Solo cambia la marca de ese renglón.
create or replace function public.panel_nota_tildar(p_id bigint, p_linea integer, p_texto text, p_ok boolean)
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare yo text := public.panel_notas_yo(); c text; a text[]; l text;
begin
  if yo is null then raise exception 'sin acceso'; end if;
  if p_id is null or p_linea is null or p_linea < 0 or p_texto is null or p_ok is null then raise exception 'Falta el dato'; end if;
  if not public.panel_nota_ve(p_id) then raise exception 'La nota ya no existe'; end if;
  select contenido into c from public.panel_notas where id = p_id for update;
  a := string_to_array(coalesce(c,''), E'\n');
  l := a[p_linea + 1];
  if l is null or left(l,2) not in ('☐ ','☑ ') or substr(l,3) <> p_texto then raise exception 'La nota cambió: abrila para tildar'; end if;
  a[p_linea + 1] := case when p_ok then '☑ ' else '☐ ' end || p_texto;
  c := array_to_string(a, E'\n');
  update public.panel_notas set contenido = c where id = p_id;
  return jsonb_build_object('id', p_id, 'contenido', c);
end $function$;

create or replace function public.panel_privada_tildar(p_id bigint, p_linea integer, p_texto text, p_ok boolean)
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare yo text := public.panel_privadas_yo(); c text; a text[]; l text;
begin
  if yo is null then raise exception 'sin acceso'; end if;
  if p_id is null or p_linea is null or p_linea < 0 or p_texto is null or p_ok is null then raise exception 'Falta el dato'; end if;
  select contenido into c from public.panel_privadas where id = p_id for update;
  if not found then raise exception 'La nota ya no existe'; end if;
  a := string_to_array(coalesce(c,''), E'\n');
  l := a[p_linea + 1];
  if l is null or left(l,2) not in ('☐ ','☑ ') or substr(l,3) <> p_texto then raise exception 'La nota cambió: abrila para tildar'; end if;
  a[p_linea + 1] := case when p_ok then '☑ ' else '☐ ' end || p_texto;
  c := array_to_string(a, E'\n');
  update public.panel_privadas set contenido = c where id = p_id;
  return jsonb_build_object('id', p_id, 'contenido', c);
end $function$;

revoke all on function public.panel_nota_tildar(bigint, integer, text, boolean) from public, anon;
revoke all on function public.panel_privada_tildar(bigint, integer, text, boolean) from public, anon;
grant execute on function public.panel_nota_tildar(bigint, integer, text, boolean) to authenticated, service_role;
grant execute on function public.panel_privada_tildar(bigint, integer, text, boolean) to authenticated, service_role;
