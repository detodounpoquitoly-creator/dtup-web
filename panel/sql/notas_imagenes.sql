-- Imágenes en notas (Ly 21/12 "Sí, agregalo"). Tabla nueva; la nota informa cuántas imágenes tiene.
create table public.panel_nota_imagenes (
  id bigserial primary key,
  nota_id bigint not null references public.panel_notas(id) on delete cascade,
  datos text not null check (datos like 'data:image/jpeg;base64,%' and length(datos) <= 800000),
  creado_por text not null,
  fecha_creacion timestamptz not null default now()
);
create index panel_nota_imagenes_nota on public.panel_nota_imagenes(nota_id);
alter table public.panel_nota_imagenes enable row level security;
revoke all on public.panel_nota_imagenes from anon, authenticated;

create or replace function public.panel_nota_json(n public.panel_notas) returns jsonb language sql stable security definer set search_path to '' as $$
  select jsonb_build_object('id', n.id, 'nombre', n.nombre, 'contenido', n.contenido,
    'fecha', n.fecha_recordatorio, 'hora', to_char(n.hora_recordatorio, 'HH24:MI'), 'rep', n.repeticion,
    'wa', n.aviso_whatsapp, 'tel', n.aviso_telefono, 'estado', n.estado_aviso,
    'pospuesto', n.pospuesto_hasta, 'editada', n.fecha_edicion, 'creada', n.fecha_creacion,
    'creado_por', coalesce((select nullif(trim(pf.nombre),'') from public.perfiles pf join auth.users u on u.id = pf.id where lower(u.email) = n.creado_por), n.creado_por),
    'personas', coalesce((select jsonb_agg(jsonb_build_object('tipo', p.tipo, 'id', p.persona_id, 'nombre', p.nombre, 'wa', p.whatsapp) order by p.nombre) from public.panel_nota_personas p where p.nota_id = n.id), '[]'::jsonb),
    'imgs', (select count(*) from public.panel_nota_imagenes i where i.nota_id = n.id));
$$;

create or replace function public.panel_nota_imagenes_de(p_nota bigint) returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if public.panel_notas_yo() is null then raise exception 'sin acceso'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'datos', i.datos) order by i.id) from public.panel_nota_imagenes i where i.nota_id = p_nota), '[]'::jsonb);
end $$;

create or replace function public.panel_nota_imagen_agregar(p_nota bigint, p_datos text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare yo text := public.panel_notas_yo(); nid bigint;
begin
  if yo is null then raise exception 'sin acceso'; end if;
  if not exists (select 1 from public.panel_notas where id = p_nota) then raise exception 'La nota ya no existe'; end if;
  if (select count(*) from public.panel_nota_imagenes where nota_id = p_nota) >= 10 then raise exception 'Máximo 10 imágenes por nota'; end if;
  if p_datos is null or p_datos not like 'data:image/jpeg;base64,%' or length(p_datos) > 800000 then raise exception 'La imagen no es válida o es muy grande'; end if;
  insert into public.panel_nota_imagenes(nota_id, datos, creado_por) values (p_nota, p_datos, yo) returning id into nid;
  update public.panel_notas set fecha_edicion = now(), editado_por = yo where id = p_nota;
  return jsonb_build_object('id', nid);
end $$;

create or replace function public.panel_nota_imagen_borrar(p_id bigint) returns jsonb language plpgsql security definer set search_path to '' as $$
declare yo text := public.panel_notas_yo(); nid bigint;
begin
  if yo is null then raise exception 'sin acceso'; end if;
  delete from public.panel_nota_imagenes where id = p_id returning nota_id into nid;
  if nid is not null then update public.panel_notas set fecha_edicion = now(), editado_por = yo where id = nid; end if;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.panel_nota_imagenes_de(bigint), public.panel_nota_imagen_agregar(bigint, text), public.panel_nota_imagen_borrar(bigint) from public, anon;
grant execute on function public.panel_nota_imagenes_de(bigint), public.panel_nota_imagen_agregar(bigint, text), public.panel_nota_imagen_borrar(bigint) to authenticated;
