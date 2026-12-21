-- Usuarios y permisos + usuario de caja por persona (Ly 21/12).
-- Casillas por usuario interno; Total ve todo siempre. Sin casillas guardadas = las de su perfil.
alter table public.panel_perfiles add column if not exists secciones text[];

create or replace function public.panel_secciones_def(p text) returns text[] language sql immutable set search_path to '' as $$
  select case p
    when 'absoluta' then array['notas','vender','tickets','catalogo','clientes','stock','etiquetas','mostrador','deposito','comprobantes','asistente','usuarios']
    when 'administrador' then array['notas','vender','tickets','catalogo','clientes','stock','etiquetas','mostrador','comprobantes','asistente']
    when 'vendedor_b' then array['notas','vender','tickets','stock']
    when 'vendedor_a' then array['notas','vender','tickets']
    else array[]::text[] end;
$$;

create or replace function public.panel_mis_secciones() returns text[] language sql stable security definer set search_path to '' as $$
  select case when p.perfil = 'absoluta' then public.panel_secciones_def('absoluta') else coalesce(p.secciones, public.panel_secciones_def(p.perfil)) end
  from public.panel_perfiles p where lower(p.email) = lower(coalesce(auth.jwt()->>'email',''));
$$;

create or replace function public.panel_puede(s text) returns boolean language sql stable security definer set search_path to '' as $$
  select coalesce(s = any(public.panel_mis_secciones()), false);
$$;

create or replace function public.panel_yo() returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare v text := public.panel_perfil();
begin
  if v is null then raise exception 'sin acceso'; end if;
  return jsonb_build_object('perfil', v, 'nombre', public.panel_quien(), 'secciones', to_jsonb(public.panel_mis_secciones()),
    'pedidos', case when v = 'absoluta' then (select count(*) from public.panel_caja_usuarios c where c.estado = 'pendiente' or c.nuevo_hash is not null) else 0 end);
end $$;

-- Usuario de caja por persona
create table public.panel_caja_usuarios (
  email text primary key,
  estado text not null check (estado in ('pendiente','activo')),
  pin_hash text not null, pin_salt text not null,
  nuevo_hash text, nuevo_salt text, recupero_pedido timestamptz,
  intentos int not null default 0, bloqueado_hasta timestamptz,
  pedido timestamptz not null default now(), autorizado timestamptz, autorizado_por text
);
alter table public.panel_caja_usuarios enable row level security;
revoke all on public.panel_caja_usuarios from anon, authenticated;

create or replace function public.panel_caja_mio() returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare c public.panel_caja_usuarios; yo text := lower(coalesce(auth.jwt()->>'email',''));
begin
  if not public.panel_puede('mostrador') then raise exception 'sin acceso'; end if;
  select * into c from public.panel_caja_usuarios where email = yo;
  if not found then return jsonb_build_object('estado', null); end if;
  return jsonb_build_object('estado', c.estado, 'recupero', c.nuevo_hash is not null);
end $$;

create or replace function public.panel_caja_pedir(p_pin text) returns jsonb language plpgsql security definer set search_path to public, extensions as $$
declare yo text := lower(coalesce(auth.jwt()->>'email','')); c public.panel_caja_usuarios; s text := encode(gen_random_bytes(16),'hex');
begin
  if not public.panel_puede('mostrador') then raise exception 'sin acceso'; end if;
  if p_pin is null or p_pin !~ '^\d{4,8}$' then raise exception 'El PIN tiene entre 4 y 8 dígitos.'; end if;
  select * into c from public.panel_caja_usuarios where email = yo;
  if found and c.estado = 'activo' then
    update public.panel_caja_usuarios set nuevo_hash = encode(digest(s||':'||p_pin,'sha256'),'hex'), nuevo_salt = s, recupero_pedido = now() where email = yo;
    return jsonb_build_object('ok', true, 'tipo', 'recupero');
  end if;
  insert into public.panel_caja_usuarios (email, estado, pin_hash, pin_salt, pedido) values (yo, 'pendiente', encode(digest(s||':'||p_pin,'sha256'),'hex'), s, now())
  on conflict (email) do update set pin_hash = excluded.pin_hash, pin_salt = excluded.pin_salt, pedido = now();
  return jsonb_build_object('ok', true, 'tipo', 'alta');
end $$;

create or replace function public.panel_caja_abrir(p_pin text) returns jsonb language plpgsql security definer set search_path to public, extensions as $$
declare c public.caja_config; u public.panel_caja_usuarios; n int; tk text; yo text := lower(coalesce(auth.jwt()->>'email',''));
begin
  if not public.panel_puede('mostrador') then raise exception 'sin acceso'; end if;
  if p_pin is null or p_pin !~ '^\d{4,8}$' then return jsonb_build_object('ok',false,'error','PIN incorrecto.'); end if;
  select * into u from public.panel_caja_usuarios where email = yo and estado = 'activo';
  if found then
    if u.bloqueado_hasta is not null and u.bloqueado_hasta > now() then return jsonb_build_object('ok',false,'error','Demasiados intentos. Probá en 5 minutos.'); end if;
    if encode(digest(u.pin_salt||':'||p_pin,'sha256'),'hex') = u.pin_hash then
      update public.panel_caja_usuarios set intentos = 0, bloqueado_hasta = null where email = yo;
    else
      n := u.intentos + 1;
      update public.panel_caja_usuarios set intentos = case when n >= 5 then 0 else n end, bloqueado_hasta = case when n >= 5 then now() + interval '5 minutes' else null end where email = yo;
      return jsonb_build_object('ok',false,'error', case when n >= 5 then 'Demasiados intentos. Esperá 5 minutos.' else 'PIN incorrecto. Te quedan '||(5-n)||' intentos.' end);
    end if;
  else
    c := public.panel_caja_conf();
    if c.bloqueado_hasta is not null and c.bloqueado_hasta > now() then return jsonb_build_object('ok',false,'error','Demasiados intentos. Probá en 5 minutos.'); end if;
    if encode(digest(c.pin_salt||':'||p_pin,'sha256'),'hex') <> c.pin_hash then
      n := coalesce(c.intentos,0) + 1;
      update public.caja_config set intentos = case when n >= 5 then 0 else n end, bloqueado_hasta = case when n >= 5 then now() + interval '5 minutes' else null end, actualizado_en = now() where id = true;
      return jsonb_build_object('ok',false,'error', case when n >= 5 then 'Demasiados intentos. Esperá 5 minutos.' else 'PIN incorrecto. Te quedan '||(5-n)||' intentos.' end);
    end if;
    update public.caja_config set intentos = 0, bloqueado_hasta = null, actualizado_en = now() where id = true;
  end if;
  tk := encode(gen_random_bytes(24),'hex');
  delete from public.panel_caja_tokens where expira < now();
  insert into public.panel_caja_tokens values (tk, auth.jwt()->>'email', public.panel_quien(), now() + interval '12 hours');
  return jsonb_build_object('ok',true,'token',tk);
end $$;

-- Pantalla Usuarios y permisos
create or replace function public.panel_usuarios_lista() returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if not public.panel_puede('usuarios') then raise exception 'sin acceso'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
      'email', p.email, 'perfil', p.perfil,
      'nombre', coalesce((select nullif(trim(pf.nombre),'') from public.perfiles pf join auth.users u on u.id = pf.id where lower(u.email) = lower(p.email)), p.email),
      'secciones', to_jsonb(case when p.perfil = 'absoluta' then public.panel_secciones_def('absoluta') else coalesce(p.secciones, public.panel_secciones_def(p.perfil)) end),
      'caja', (select jsonb_build_object('estado', c.estado, 'pedido', c.pedido, 'recupero', c.recupero_pedido) from public.panel_caja_usuarios c where c.email = lower(p.email))
    ) order by case p.perfil when 'absoluta' then 0 when 'administrador' then 1 else 2 end, p.email) from public.panel_perfiles p), '[]'::jsonb);
end $$;

create or replace function public.panel_usuario_seccion(p_email text, p_seccion text, p_si boolean) returns jsonb language plpgsql security definer set search_path to '' as $$
declare p public.panel_perfiles; cur text[];
begin
  if public.panel_perfil() is distinct from 'absoluta' then raise exception 'Solo Total puede cambiar permisos'; end if;
  if p_seccion is null or not (p_seccion = any(public.panel_secciones_def('absoluta'))) then raise exception 'Sección inválida'; end if;
  select * into p from public.panel_perfiles where lower(email) = lower(p_email);
  if not found then raise exception 'Usuario inexistente'; end if;
  if p.perfil = 'absoluta' then raise exception 'Total tiene acceso a todo'; end if;
  cur := coalesce(p.secciones, public.panel_secciones_def(p.perfil));
  if p_si then if not (p_seccion = any(cur)) then cur := cur || p_seccion; end if;
  else cur := array_remove(cur, p_seccion); end if;
  update public.panel_perfiles set secciones = cur where email = p.email;
  if not p_si and p_seccion = 'mostrador' then delete from public.panel_caja_tokens where lower(email) = lower(p.email); end if;
  return jsonb_build_object('secciones', to_jsonb(cur));
end $$;

create or replace function public.panel_caja_resolver(p_email text, p_que text, p_si boolean) returns jsonb language plpgsql security definer set search_path to '' as $$
declare c public.panel_caja_usuarios;
begin
  if public.panel_perfil() is distinct from 'absoluta' then raise exception 'Solo Total puede autorizar'; end if;
  select * into c from public.panel_caja_usuarios where email = lower(p_email);
  if not found then raise exception 'No hay pedido'; end if;
  if p_que = 'alta' then
    if c.estado <> 'pendiente' then raise exception 'Ese usuario ya está autorizado'; end if;
    if p_si then update public.panel_caja_usuarios set estado = 'activo', autorizado = now(), autorizado_por = public.panel_quien(), intentos = 0, bloqueado_hasta = null where email = c.email;
    else delete from public.panel_caja_usuarios where email = c.email; end if;
  elsif p_que = 'recupero' then
    if c.nuevo_hash is null then raise exception 'No hay pedido de PIN'; end if;
    if p_si then update public.panel_caja_usuarios set pin_hash = nuevo_hash, pin_salt = nuevo_salt, nuevo_hash = null, nuevo_salt = null, recupero_pedido = null, intentos = 0, bloqueado_hasta = null, autorizado = now(), autorizado_por = public.panel_quien() where email = c.email;
    else update public.panel_caja_usuarios set nuevo_hash = null, nuevo_salt = null, recupero_pedido = null where email = c.email; end if;
  else raise exception 'Pedido inválido'; end if;
  return jsonb_build_object('ok', true);
end $$;

do $$ declare f text; begin
  foreach f in array array['panel_caja_mio()','panel_caja_pedir(text)','panel_usuarios_lista()','panel_usuario_seccion(text,text,boolean)','panel_caja_resolver(text,text,boolean)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['panel_secciones_def(text)','panel_mis_secciones()','panel_puede(text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
  end loop;
end $$;
grant execute on function public.panel_puede(text), public.panel_mis_secciones() to authenticated;

-- Respaldo y reescritura de los controles de acceso (perfil -> casillas)
create table if not exists public.panel_respaldo_funciones (nombre text, def text, fecha timestamptz default now());
do $$ declare r record; d text; nd text; sec text;
  m jsonb := '{"panel_asistente_datos":"asistente","panel_escaner":"asistente","panel_catalogo_crear":"catalogo","panel_catalogo_lista":"catalogo",
   "panel_cliente_activar":"clientes","panel_cliente_compras":"clientes","panel_cliente_contacto":"clientes","panel_cliente_guardar":"clientes",
   "panel_cliente_pendiente_poner":"clientes","panel_cliente_pendiente_responder":"clientes","panel_cliente_pendientes":"clientes","panel_clientes":"clientes",
   "panel_deposito_buscar":"deposito","panel_deposito_fraccionar":"deposito","panel_caja_ok":"mostrador",
   "panel_contar_stock":"stock","panel_editar_producto":"stock","panel_proveedor_color_guardar":"stock","panel_etiquetas_datos":"etiquetas"}';
begin
  for r in select p.oid, p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in (select jsonb_object_keys(m)) loop
    sec := m->>r.proname; d := pg_get_functiondef(r.oid);
    insert into public.panel_respaldo_funciones(nombre, def) values (r.proname, d);
    nd := d;
    nd := replace(nd, 'public.panel_perfil() not in (''absoluta'',''administrador'') or public.panel_perfil() is null', 'not public.panel_puede('''||sec||''')');
    nd := replace(nd, 'public.panel_perfil() in (''absoluta'',''administrador'')', 'public.panel_puede('''||sec||''')');
    nd := replace(nd, 'v_perfil not in (''absoluta'',''administrador'',''vendedor_b'') or v_perfil is null', 'not public.panel_puede('''||sec||''')');
    nd := replace(nd, 'v_perfil is null or v_perfil not in (''absoluta'',''administrador'',''vendedor_b'')', 'not public.panel_puede('''||sec||''')');
    nd := replace(nd, 'v is null or v not in (''absoluta'',''administrador'')', 'not public.panel_puede('''||sec||''')');
    if nd = d then raise exception 'No se pudo cambiar %', r.proname; end if;
    execute nd;
  end loop;
end $$;
