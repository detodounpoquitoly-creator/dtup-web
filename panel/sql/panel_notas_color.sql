-- Ly 22/12: Notas con el estilo de Stock rápido. Color por nota (paleta de Stock) y nota hecha.
-- No cambia nombre, contenido, personas, imágenes ni recordatorios. Marcar color o hecha no cambia "Editada".
alter table public.panel_notas add column if not exists color text check (color in ('','amarillo','celeste','verde','rosa','naranja','violeta','gris'));
alter table public.panel_notas add column if not exists hecha boolean not null default false;
alter table public.panel_notas add column if not exists hecha_at timestamptz;
alter table public.panel_notas add column if not exists hecha_por text;

-- Notas que ya existen: tono rotando la paleta, de la más vieja a la más nueva.
with r as (select id, (array['amarillo','celeste','verde','rosa','naranja','violeta','gris'])[((row_number() over (order by id) - 1) % 7) + 1] c from public.panel_notas where color is null)
update public.panel_notas n set color = r.c from r where r.id = n.id;
insert into public.panel_config (clave, valor) values ('notas_color_sig', ((select count(*) from public.panel_notas) % 7)::text)
on conflict (clave) do update set valor = excluded.valor;

-- Nota nueva sin color elegido: toma el siguiente de la rotación.
create or replace function public.panel_notas_color_rotar() returns trigger language plpgsql security definer set search_path to '' as $f$
declare i int; rot text[] := array['amarillo','celeste','verde','rosa','naranja','violeta','gris'];
begin
  if new.color is null then
    select coalesce(nullif(valor,'')::int, 0) into i from public.panel_config where clave = 'notas_color_sig' for update;
    i := coalesce(i, 0) % 7;
    new.color := rot[i + 1];
    insert into public.panel_config (clave, valor) values ('notas_color_sig', ((i + 1) % 7)::text)
    on conflict (clave) do update set valor = excluded.valor;
  end if;
  return new;
end $f$;
drop trigger if exists panel_notas_color_rotar on public.panel_notas;
create trigger panel_notas_color_rotar before insert on public.panel_notas for each row execute function public.panel_notas_color_rotar();

create or replace function public.panel_notas_color_sig() returns text language plpgsql stable security definer set search_path to '' as $f$
declare i int;
begin
  if public.panel_notas_yo() is null then raise exception 'sin acceso'; end if;
  select coalesce(nullif(valor,'')::int, 0) into i from public.panel_config where clave = 'notas_color_sig';
  return (array['amarillo','celeste','verde','rosa','naranja','violeta','gris'])[(coalesce(i,0) % 7) + 1];
end $f$;

create or replace function public.panel_nota_color(p_id bigint, p_color text) returns jsonb language plpgsql security definer set search_path to '' as $f$
begin
  if public.panel_notas_yo() is null then raise exception 'sin acceso'; end if;
  if p_color is null or p_color not in ('','amarillo','celeste','verde','rosa','naranja','violeta','gris') then raise exception 'Color inválido'; end if;
  update public.panel_notas set color = p_color where id = p_id;
  if not found then raise exception 'La nota ya no existe'; end if;
  return jsonb_build_object('id', p_id, 'color', p_color);
end $f$;

create or replace function public.panel_nota_hecha(p_id bigint, p_hecha boolean) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare yo text := public.panel_notas_yo();
begin
  if yo is null then raise exception 'sin acceso'; end if;
  if p_hecha is null then raise exception 'Falta el dato'; end if;
  update public.panel_notas set hecha = p_hecha, hecha_at = case when p_hecha then now() end, hecha_por = case when p_hecha then yo end where id = p_id;
  if not found then raise exception 'La nota ya no existe'; end if;
  return jsonb_build_object('id', p_id, 'hecha', p_hecha);
end $f$;

revoke all on function public.panel_notas_color_rotar() from public, anon, authenticated;
revoke all on function public.panel_notas_color_sig() from public, anon;
revoke all on function public.panel_nota_color(bigint, text) from public, anon;
revoke all on function public.panel_nota_hecha(bigint, boolean) from public, anon;
grant execute on function public.panel_notas_color_sig() to authenticated;
grant execute on function public.panel_nota_color(bigint, text) to authenticated;
grant execute on function public.panel_nota_hecha(bigint, boolean) to authenticated;

-- La lista de notas suma color y hecha.
do $m$
declare d text := pg_get_functiondef('public.panel_nota_json(public.panel_notas)'::regprocedure); n text;
begin
  n := replace(d, $x$'imgs', (select$x$, $x$'color', n.color, 'hecha', n.hecha, 'imgs', (select$x$);
  if n = d then raise exception 'no se encontró dónde agregar color'; end if;
  execute n;
end $m$;
