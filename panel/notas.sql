-- Notas con recordatorio (pedido de Ly 21/12). Solo agrega tablas y funciones nuevas.
create table if not exists public.panel_config (clave text primary key, valor text not null);
alter table public.panel_config enable row level security;
revoke all on public.panel_config from anon, authenticated;

create table public.panel_notas (
  id bigserial primary key,
  nombre text not null default 'Sin título',
  contenido text not null default '',
  fecha_recordatorio date,
  hora_recordatorio time,
  repeticion text not null default 'nunca' check (repeticion in ('nunca','diario','semanal','mensual')),
  aviso_whatsapp boolean not null default true,
  aviso_telefono boolean not null default true,
  estado_aviso text check (estado_aviso in ('pendiente','enviado','pospuesto','hecho')),
  proximo_aviso timestamptz,
  avisado boolean not null default false,
  pospuesto_hasta timestamptz,
  creado_por text not null,
  editado_por text,
  fecha_creacion timestamptz not null default now(),
  fecha_edicion timestamptz not null default now()
);
create table public.panel_nota_personas (
  nota_id bigint not null references public.panel_notas(id) on delete cascade,
  tipo text not null check (tipo in ('usuario','contacto')),
  persona_id text not null,
  nombre text not null,
  whatsapp text,
  primary key (nota_id, tipo, persona_id)
);
create table public.panel_contactos (
  id bigserial primary key,
  nombre text not null,
  whatsapp text not null,
  usuario_id text,
  creado_por text not null,
  fecha timestamptz not null default now()
);
create table public.panel_push (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  email text not null,
  creado timestamptz not null default now(),
  ultimo_error text
);
create table public.panel_nota_avisos (
  id bigserial primary key,
  nota_id bigint not null references public.panel_notas(id) on delete cascade,
  programado timestamptz not null,
  enviado timestamptz not null default now(),
  estado text not null default 'abierto' check (estado in ('abierto','pospuesto','hecho','reemplazado')),
  whatsapp_pendiente int not null default 0,
  push_enviados int not null default 0
);
create index on public.panel_notas (proximo_aviso) where not avisado;
create index on public.panel_notas (pospuesto_hasta) where pospuesto_hasta is not null;
create index on public.panel_nota_avisos (nota_id, estado);
do $$ declare t text; begin
  foreach t in array array['panel_notas','panel_nota_personas','panel_contactos','panel_push','panel_nota_avisos'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop; end $$;

-- 549 + 10 dígitos (Argentina). Devuelve null si no se puede.
create or replace function public.panel_wa_norm(p text) returns text language plpgsql immutable set search_path to '' as $$
declare d text := regexp_replace(coalesce(p,''), '\D', '', 'g');
begin
  if d = '' then return null; end if;
  if d like '549%' and length(d) = 13 then return d; end if;
  if d like '54%' then d := substr(d, 3); end if;
  if d like '9%' and length(d) = 11 then d := substr(d, 2); end if;
  if d like '0%' then d := substr(d, 2); end if;
  if length(d) = 12 and substr(d, 3, 2) = '15' then d := substr(d, 1, 2) || substr(d, 5); end if;
  if length(d) = 13 and substr(d, 4, 2) = '15' then d := substr(d, 1, 3) || substr(d, 6); end if;
  if length(d) = 12 and substr(d, 5, 2) = '15' then d := substr(d, 1, 4) || substr(d, 7); end if;
  if length(d) <> 10 then return null; end if;
  return '549' || d;
end $$;

create or replace function public.panel_notas_yo() returns text language sql stable security definer set search_path to '' as $$
  select lower(p.email) from public.panel_perfiles p where lower(p.email) = lower(coalesce(auth.jwt()->>'email',''));
$$;

-- Hora local de Argentina -> instante
create or replace function public.panel_nota_instante(f date, h time) returns timestamptz language sql immutable set search_path to '' as $$
  select case when f is null or h is null then null else (f + h) at time zone 'America/Argentina/Cordoba' end;
$$;

create or replace function public.panel_nota_json(n public.panel_notas) returns jsonb language sql stable security definer set search_path to '' as $$
  select jsonb_build_object('id', n.id, 'nombre', n.nombre, 'contenido', n.contenido,
    'fecha', n.fecha_recordatorio, 'hora', to_char(n.hora_recordatorio, 'HH24:MI'), 'rep', n.repeticion,
    'wa', n.aviso_whatsapp, 'tel', n.aviso_telefono, 'estado', n.estado_aviso,
    'pospuesto', n.pospuesto_hasta, 'editada', n.fecha_edicion, 'creada', n.fecha_creacion,
    'creado_por', coalesce((select nullif(trim(pf.nombre),'') from public.perfiles pf join auth.users u on u.id = pf.id where lower(u.email) = n.creado_por), n.creado_por),
    'personas', coalesce((select jsonb_agg(jsonb_build_object('tipo', p.tipo, 'id', p.persona_id, 'nombre', p.nombre, 'wa', p.whatsapp) order by p.nombre) from public.panel_nota_personas p where p.nota_id = n.id), '[]'::jsonb));
$$;

create or replace function public.panel_notas_lista() returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if public.panel_notas_yo() is null then raise exception 'sin acceso'; end if;
  return coalesce((select jsonb_agg(public.panel_nota_json(n) order by n.fecha_edicion desc) from public.panel_notas n), '[]'::jsonb);
end $$;

-- Usuarios del panel y contactos para "Elegir persona".
create or replace function public.panel_notas_personas() returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare yo text := public.panel_notas_yo(); por_usuario boolean;
begin
  if yo is null then raise exception 'sin acceso'; end if;
  por_usuario := coalesce((select valor = '1' from public.panel_config where clave = 'contactos_por_usuario'), false);
  return jsonb_build_object(
    'usuarios', coalesce((select jsonb_agg(jsonb_build_object('id', lower(pp.email), 'nombre', coalesce(nullif(trim(pf.nombre),''), pp.email), 'wa', public.panel_wa_norm(pf.telefono)) order by coalesce(nullif(trim(pf.nombre),''), pp.email))
      from public.panel_perfiles pp left join auth.users u on lower(u.email) = lower(pp.email) left join public.perfiles pf on pf.id = u.id), '[]'::jsonb),
    'contactos', coalesce((select jsonb_agg(jsonb_build_object('id', c.id::text, 'nombre', c.nombre, 'wa', c.whatsapp) order by c.nombre)
      from public.panel_contactos c where not por_usuario or c.usuario_id = yo), '[]'::jsonb),
    'por_usuario', por_usuario);
end $$;

create or replace function public.panel_contacto_guardar(p_id bigint, p_nombre text, p_wa text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare yo text := public.panel_notas_yo(); w text := public.panel_wa_norm(p_wa); n text := trim(coalesce(p_nombre,'')); r public.panel_contactos; por_usuario boolean;
begin
  if yo is null then raise exception 'sin acceso'; end if;
  if n = '' then raise exception 'Poné el nombre'; end if;
  if w is null then raise exception 'El WhatsApp no es válido: poné característica y número'; end if;
  por_usuario := coalesce((select valor = '1' from public.panel_config where clave = 'contactos_por_usuario'), false);
  if p_id is null then
    insert into public.panel_contactos (nombre, whatsapp, usuario_id, creado_por) values (n, w, yo, yo) returning * into r;
  else
    update public.panel_contactos set nombre = n, whatsapp = w where id = p_id and (not por_usuario or usuario_id = yo) returning * into r;
    if r.id is null then raise exception 'Contacto inexistente'; end if;
    update public.panel_nota_personas set nombre = n, whatsapp = w where tipo = 'contacto' and persona_id = p_id::text;
  end if;
  return jsonb_build_object('id', r.id::text, 'nombre', r.nombre, 'wa', r.whatsapp);
end $$;

create or replace function public.panel_contacto_borrar(p_id bigint) returns jsonb language plpgsql security definer set search_path to '' as $$
declare yo text := public.panel_notas_yo(); por_usuario boolean;
begin
  if yo is null then raise exception 'sin acceso'; end if;
  por_usuario := coalesce((select valor = '1' from public.panel_config where clave = 'contactos_por_usuario'), false);
  delete from public.panel_contactos where id = p_id and (not por_usuario or usuario_id = yo);
  if not found then raise exception 'Contacto inexistente'; end if;
  return jsonb_build_object('ok', true);
end $$;

-- Guarda una nota (nueva si p_id es null). p_personas: [{tipo,id}] (los datos se toman de la base).
create or replace function public.panel_nota_guardar(p_id bigint, p_nombre text, p_contenido text, p_fecha date, p_hora time, p_rep text, p_wa boolean, p_tel boolean, p_personas jsonb)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare yo text := public.panel_notas_yo(); n public.panel_notas; nom text := nullif(trim(coalesce(p_nombre,'')), ''); cuando timestamptz; con_rec boolean; x jsonb; v_nom text; v_wa text; cambio_rec boolean;
begin
  if yo is null then raise exception 'sin acceso'; end if;
  if p_rep is null or p_rep not in ('nunca','diario','semanal','mensual') then raise exception 'Repetición inválida'; end if;
  if length(coalesce(p_contenido,'')) > 20000 or length(coalesce(nom,'')) > 200 then raise exception 'La nota es demasiado larga'; end if;
  con_rec := p_fecha is not null and p_hora is not null;
  if (p_fecha is null) <> (p_hora is null) then raise exception 'Completá fecha y hora'; end if;
  if con_rec and jsonb_array_length(coalesce(p_personas,'[]'::jsonb)) = 0 then raise exception 'Elegí a quién avisar'; end if;
  cuando := public.panel_nota_instante(p_fecha, p_hora);
  if p_id is null then
    if con_rec and cuando <= now() then raise exception 'La fecha y hora ya pasó'; end if;
    insert into public.panel_notas (nombre, contenido, fecha_recordatorio, hora_recordatorio, repeticion, aviso_whatsapp, aviso_telefono, estado_aviso, proximo_aviso, avisado, creado_por, editado_por)
    values (coalesce(nom,'Sin título'), coalesce(p_contenido,''), p_fecha, p_hora, case when con_rec then p_rep else 'nunca' end, coalesce(p_wa,true), coalesce(p_tel,true),
      case when con_rec then 'pendiente' end, cuando, false, yo, yo) returning * into n;
  else
    select * into n from public.panel_notas where id = p_id for update;
    if n.id is null then raise exception 'La nota ya no existe'; end if;
    cambio_rec := n.fecha_recordatorio is distinct from p_fecha or n.hora_recordatorio is distinct from p_hora or n.repeticion is distinct from (case when con_rec then p_rep else 'nunca' end);
    if con_rec and cambio_rec and cuando <= now() then raise exception 'La fecha y hora ya pasó'; end if;
    update public.panel_notas set nombre = coalesce(nom,'Sin título'), contenido = coalesce(p_contenido,''), aviso_whatsapp = coalesce(p_wa,true), aviso_telefono = coalesce(p_tel,true),
      editado_por = yo, fecha_edicion = now(),
      fecha_recordatorio = p_fecha, hora_recordatorio = p_hora, repeticion = case when con_rec then p_rep else 'nunca' end,
      estado_aviso = case when not con_rec then null when cambio_rec then 'pendiente' else estado_aviso end,
      proximo_aviso = cuando,
      avisado = case when not con_rec then false when cambio_rec then false else avisado end,
      pospuesto_hasta = case when not con_rec or cambio_rec then null else pospuesto_hasta end
    where id = p_id returning * into n;
    if not con_rec or cambio_rec then update public.panel_nota_avisos set estado = 'reemplazado' where nota_id = n.id and estado in ('abierto','pospuesto'); end if;
  end if;
  delete from public.panel_nota_personas where nota_id = n.id;
  for x in select * from jsonb_array_elements(coalesce(p_personas,'[]'::jsonb)) loop
    v_nom := null; v_wa := null;
    if x->>'tipo' = 'usuario' then
      select coalesce(nullif(trim(pf.nombre),''), pp.email), public.panel_wa_norm(pf.telefono) into v_nom, v_wa
        from public.panel_perfiles pp left join auth.users u on lower(u.email) = lower(pp.email) left join public.perfiles pf on pf.id = u.id where lower(pp.email) = lower(x->>'id');
      if v_nom is null then raise exception 'Usuario inexistente'; end if;
      if v_wa is null then raise exception '% no tiene WhatsApp cargado', v_nom; end if;
    elsif x->>'tipo' = 'contacto' and (x->>'id') ~ '^\d+$' then
      select c.nombre, c.whatsapp into v_nom, v_wa from public.panel_contactos c where c.id = (x->>'id')::bigint;
      if v_nom is null then raise exception 'Contacto inexistente'; end if;
    else raise exception 'Persona inválida'; end if;
    insert into public.panel_nota_personas (nota_id, tipo, persona_id, nombre, whatsapp) values (n.id, x->>'tipo', lower(x->>'id'), v_nom, v_wa) on conflict do nothing;
  end loop;
  return public.panel_nota_json(n);
end $$;

create or replace function public.panel_nota_borrar(p_id bigint) returns jsonb language plpgsql security definer set search_path to '' as $$
begin
  if public.panel_notas_yo() is null then raise exception 'sin acceso'; end if;
  delete from public.panel_notas where id = p_id;
  if not found then raise exception 'La nota ya no existe'; end if;
  return jsonb_build_object('ok', true);
end $$;

-- Avisos abiertos para el usuario: los de notas donde está elegido (o que creó, si no eligió a ningún usuario).
create or replace function public.panel_notas_mis_avisos() returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare yo text := public.panel_notas_yo();
begin
  if yo is null then raise exception 'sin acceso'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'nota', n.id, 'nombre', n.nombre, 'contenido', left(n.contenido, 300), 'programado', a.programado) order by a.enviado desc)
    from public.panel_nota_avisos a join public.panel_notas n on n.id = a.nota_id
    where a.estado = 'abierto' and (exists (select 1 from public.panel_nota_personas p where p.nota_id = n.id and p.tipo = 'usuario' and p.persona_id = yo)
      or (n.creado_por = yo and not exists (select 1 from public.panel_nota_personas p where p.nota_id = n.id and p.tipo = 'usuario')))), '[]'::jsonb);
end $$;

create or replace function public.panel_nota_aviso_responder(p_id bigint, p_accion text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare a public.panel_nota_avisos; n public.panel_notas;
begin
  if public.panel_notas_yo() is null then raise exception 'sin acceso'; end if;
  if p_accion not in ('posponer','hecho') then raise exception 'Acción inválida'; end if;
  select * into a from public.panel_nota_avisos where id = p_id for update;
  if a.id is null or a.estado <> 'abierto' then return jsonb_build_object('ok', true, 'ya', true); end if;
  select * into n from public.panel_notas where id = a.nota_id for update;
  if p_accion = 'posponer' then
    update public.panel_nota_avisos set estado = 'pospuesto' where id = a.id;
    update public.panel_notas set pospuesto_hasta = now() + interval '10 minutes', estado_aviso = 'pospuesto' where id = n.id;
  else
    update public.panel_nota_avisos set estado = 'hecho' where id = a.id;
    update public.panel_notas set pospuesto_hasta = null, estado_aviso = case when repeticion = 'nunca' then 'hecho' else 'pendiente' end where id = n.id;
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.panel_push_guardar(p_endpoint text, p_p256dh text, p_auth text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare yo text := public.panel_notas_yo();
begin
  if yo is null then raise exception 'sin acceso'; end if;
  if p_endpoint !~ '^https://' or length(p_endpoint) > 1000 or length(coalesce(p_p256dh,'')) > 200 or length(coalesce(p_auth,'')) > 100 then raise exception 'datos inválidos'; end if;
  insert into public.panel_push (endpoint, p256dh, auth, email) values (p_endpoint, p_p256dh, p_auth, yo)
    on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, email = excluded.email, creado = now(), ultimo_error = null;
  return jsonb_build_object('ok', true, 'telefonos', (select count(*) from public.panel_push where email = yo));
end $$;

create or replace function public.panel_push_estado() returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare yo text := public.panel_notas_yo();
begin
  if yo is null then raise exception 'sin acceso'; end if;
  return jsonb_build_object('telefonos', (select count(*) from public.panel_push where email = yo));
end $$;

-- Lo llama el revisor cada 1 minuto (sin usuario): valida la clave guardada en panel_config.
create or replace function public.panel_notas_clave_ok(p_clave text) returns boolean language sql stable security definer set search_path to '' as $$
  select coalesce(p_clave,'') <> '' and exists (select 1 from public.panel_config where clave = 'notas_revisor' and valor = encode(extensions.digest(p_clave, 'sha256'), 'hex'));
$$;

create or replace function public.panel_notas_disparar(p_clave text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare n public.panel_notas; sale jsonb := '[]'::jsonb; prog timestamptz; sig timestamp; pasos interval; aid bigint; destinos text[]; nwa int;
begin
  if not public.panel_notas_clave_ok(p_clave) then raise exception 'sin acceso'; end if;
  for n in select * from public.panel_notas
    where (proximo_aviso <= now() and not avisado and estado_aviso in ('pendiente','pospuesto','enviado'))
       or (pospuesto_hasta is not null and pospuesto_hasta <= now())
    order by id for update skip locked loop
    if n.pospuesto_hasta is not null and n.pospuesto_hasta <= now() then
      prog := n.pospuesto_hasta;
      update public.panel_notas set pospuesto_hasta = null, estado_aviso = case when repeticion = 'nunca' then 'enviado' else 'pendiente' end where id = n.id;
    else
      prog := n.proximo_aviso;
      if n.repeticion = 'nunca' then
        update public.panel_notas set avisado = true, estado_aviso = 'enviado' where id = n.id;
      else
        pasos := case n.repeticion when 'diario' then interval '1 day' when 'semanal' then interval '7 days' else interval '1 month' end;
        sig := n.fecha_recordatorio + n.hora_recordatorio;
        while (sig at time zone 'America/Argentina/Cordoba') <= now() loop sig := sig + pasos; end loop;
        update public.panel_notas set fecha_recordatorio = sig::date, hora_recordatorio = sig::time, proximo_aviso = sig at time zone 'America/Argentina/Cordoba', avisado = false, estado_aviso = 'pendiente' where id = n.id;
      end if;
    end if;
    update public.panel_nota_avisos set estado = 'reemplazado' where nota_id = n.id and estado in ('abierto','pospuesto');
    select array_agg(distinct persona_id) into destinos from public.panel_nota_personas where nota_id = n.id and tipo = 'usuario';
    if destinos is null then destinos := array[n.creado_por]; end if;
    select count(*) into nwa from public.panel_nota_personas where nota_id = n.id and n.aviso_whatsapp and whatsapp is not null;
    insert into public.panel_nota_avisos (nota_id, programado, whatsapp_pendiente) values (n.id, prog, nwa) returning id into aid;
    sale := sale || jsonb_build_array(jsonb_build_object('aviso', aid, 'nota', n.id, 'nombre', n.nombre,
      'push', case when n.aviso_telefono then coalesce((select jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth)) from public.panel_push s where s.email = any(destinos)), '[]'::jsonb) else '[]'::jsonb end,
      'whatsapp', case when n.aviso_whatsapp then coalesce((select jsonb_agg(jsonb_build_object('nombre', p.nombre, 'wa', p.whatsapp)) from public.panel_nota_personas p where p.nota_id = n.id and p.whatsapp is not null), '[]'::jsonb) else '[]'::jsonb end));
  end loop;
  return sale;
end $$;

create or replace function public.panel_notas_resultado(p_clave text, p_aviso bigint, p_enviados int, p_borrar text[]) returns jsonb language plpgsql security definer set search_path to '' as $$
begin
  if not public.panel_notas_clave_ok(p_clave) then raise exception 'sin acceso'; end if;
  update public.panel_nota_avisos set push_enviados = coalesce(p_enviados,0) where id = p_aviso;
  if p_borrar is not null then delete from public.panel_push where endpoint = any(p_borrar); end if;
  return jsonb_build_object('ok', true);
end $$;

do $$ declare f text; begin
  foreach f in array array['panel_notas_lista()','panel_notas_personas()','panel_contacto_guardar(bigint,text,text)','panel_contacto_borrar(bigint)',
    'panel_nota_guardar(bigint,text,text,date,time,text,boolean,boolean,jsonb)','panel_nota_borrar(bigint)','panel_notas_mis_avisos()','panel_nota_aviso_responder(bigint,text)',
    'panel_push_guardar(text,text,text)','panel_push_estado()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['panel_notas_disparar(text)','panel_notas_resultado(text,bigint,int,text[])'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
  foreach f in array array['panel_notas_yo()','panel_nota_instante(date,time)','panel_nota_json(public.panel_notas)','panel_notas_clave_ok(text)','panel_wa_norm(text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;

-- Agregados después (migraciones panel_notas_mi_whatsapp, panel_wa_norm_igual_panel, panel_notas_disparar_contenido):
-- panel_mi_whatsapp(p_wa) guarda el WhatsApp del usuario en perfiles.telefono; panel_push_estado devuelve también 'wa';
-- panel_wa_norm igual a telWa() del panel; panel_notas_disparar devuelve 'contenido'.
-- La clave del revisor (panel_config.notas_revisor) y las claves VAPID viven como secretos del worker y en la base solo el hash.
