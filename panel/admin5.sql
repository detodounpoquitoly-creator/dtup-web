create table if not exists public.panel_caja_tokens (token text primary key, email text not null, usuario text, expira timestamptz not null);
alter table public.panel_caja_tokens enable row level security;

create or replace function public.panel_caja_ok(p_token text) returns boolean language sql stable security definer set search_path to '' as $$
  select exists(select 1 from public.panel_caja_tokens t where t.token = p_token and lower(t.email) = lower(coalesce(auth.jwt()->>'email','')) and t.expira > now())
     and public.panel_perfil() in ('absoluta','administrador');
$$;

create or replace function public.panel_caja_hoy() returns date language sql stable as $$ select (now() at time zone 'America/Argentina/Buenos_Aires')::date $$;

create or replace function public.panel_caja_conf() returns public.caja_config language plpgsql security definer set search_path to public, extensions as $$
declare c public.caja_config; s text;
begin
  select * into c from public.caja_config where id = true;
  if found then return c; end if;
  s := encode(gen_random_bytes(16),'hex');
  insert into public.caja_config (id, pin_hash, pin_salt, intentos, bloqueado_hasta) values (true, encode(digest(s||':'||'1234','sha256'),'hex'), s, 0, null) returning * into c;
  return c;
end $$;

create or replace function public.panel_caja_abrir(p_pin text) returns jsonb language plpgsql security definer set search_path to public, extensions as $$
declare c public.caja_config; n int; tk text;
begin
  if public.panel_perfil() not in ('absoluta','administrador') or public.panel_perfil() is null then raise exception 'sin acceso'; end if;
  if p_pin is null or p_pin !~ '^\d{4,8}$' then return jsonb_build_object('ok',false,'error','PIN incorrecto.'); end if;
  c := public.panel_caja_conf();
  if c.bloqueado_hasta is not null and c.bloqueado_hasta > now() then return jsonb_build_object('ok',false,'error','Demasiados intentos. Probá en 5 minutos.'); end if;
  if encode(digest(c.pin_salt||':'||p_pin,'sha256'),'hex') = c.pin_hash then
    update public.caja_config set intentos = 0, bloqueado_hasta = null, actualizado_en = now() where id = true;
    tk := encode(gen_random_bytes(24),'hex');
    delete from public.panel_caja_tokens where expira < now();
    insert into public.panel_caja_tokens values (tk, auth.jwt()->>'email', public.panel_quien(), now() + interval '12 hours');
    return jsonb_build_object('ok',true,'token',tk);
  end if;
  n := coalesce(c.intentos,0) + 1;
  update public.caja_config set intentos = case when n >= 5 then 0 else n end, bloqueado_hasta = case when n >= 5 then now() + interval '5 minutes' else null end, actualizado_en = now() where id = true;
  return jsonb_build_object('ok',false,'error', case when n >= 5 then 'Demasiados intentos. Esperá 5 minutos.' else 'PIN incorrecto. Te quedan '||(5-n)||' intentos.' end);
end $$;

create or replace function public.panel_caja_datos(p_token text) returns jsonb language plpgsql security definer set search_path to public as $$
declare f date := public.panel_caja_hoy();
begin
  if not public.panel_caja_ok(p_token) then return jsonb_build_object('pin', true); end if;
  return jsonb_build_object('fecha', f, 'nombre', public.panel_quien(),
    'fondo', coalesce((select fondo from public.caja_dias where fecha = f), 0),
    'movs', coalesce((select jsonb_agg(jsonb_build_object('id',id,'hora',to_char(hora,'HH24:MI'),'importe',importe,'nota',nota) order by hora, id) from public.caja_movimientos where fecha = f), '[]'::jsonb));
end $$;

create or replace function public.panel_caja_anotar(p_token text, p_importe numeric, p_nota text) returns jsonb language plpgsql security definer set search_path to public as $$
declare v numeric := round(p_importe, 2); r record;
begin
  if not public.panel_caja_ok(p_token) then raise exception 'Caja cerrada: ingresá el PIN'; end if;
  if v is null or v = 0 or abs(v) > 999999999 then raise exception 'Escribí un importe distinto de 0.'; end if;
  insert into public.caja_movimientos (importe, nota, id_usuario, usuario) values (v, nullif(left(trim(coalesce(p_nota,'')),200),''), auth.uid(), public.panel_quien()) returning id, hora, importe, nota into r;
  return jsonb_build_object('id',r.id,'hora',to_char(r.hora,'HH24:MI'),'importe',r.importe,'nota',r.nota);
end $$;

create or replace function public.panel_caja_fondo(p_token text, p_fondo numeric) returns jsonb language plpgsql security definer set search_path to public as $$
declare f date := public.panel_caja_hoy();
begin
  if not public.panel_caja_ok(p_token) then raise exception 'Caja cerrada: ingresá el PIN'; end if;
  if p_fondo is null or p_fondo < 0 then raise exception 'El fondo tiene que ser un número mayor o igual a 0.'; end if;
  insert into public.caja_dias (fecha, fondo, usuario, actualizado_en) values (f, round(p_fondo,2), public.panel_quien(), now())
  on conflict (fecha) do update set fondo = excluded.fondo, usuario = excluded.usuario, actualizado_en = now();
  return jsonb_build_object('fondo', round(p_fondo,2));
end $$;

create or replace function public.panel_caja_pin_nuevo(p_token text, p_nuevo text) returns jsonb language plpgsql security definer set search_path to public, extensions as $$
declare s text := encode(gen_random_bytes(16),'hex');
begin
  if not public.panel_caja_ok(p_token) then raise exception 'Caja cerrada: ingresá el PIN'; end if;
  if p_nuevo is null or p_nuevo !~ '^\d{4,8}$' then raise exception 'El PIN tiene entre 4 y 8 dígitos.'; end if;
  perform public.panel_caja_conf();
  update public.caja_config set pin_hash = encode(digest(s||':'||p_nuevo,'sha256'),'hex'), pin_salt = s, intentos = 0, bloqueado_hasta = null, actualizado_en = now() where id = true;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.panel_caja_cerrar(p_token text) returns jsonb language sql security definer set search_path to '' as $$
  delete from public.panel_caja_tokens where token = p_token; select jsonb_build_object('ok', true);
$$;

create or replace function public.panel_deposito_buscar(p_q text) returns jsonb language plpgsql stable security definer set search_path to public as $$
declare q text := trim(regexp_replace(coalesce(p_q,''), '[,()"*%\\_]', ' ', 'g'));
begin
  if public.panel_perfil() not in ('absoluta','administrador') or public.panel_perfil() is null then raise exception 'sin acceso'; end if;
  if q = '' then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(x order by x->>'n') from (
    select jsonb_build_object('id', p.id_producto, 'n', p.nombre, 'ci', p.codigo_interno, 'ean', p.codigo_ean, 'img', p.imagen_url, 's', p.stock_actual,
      'pr', (select case when coalesce(pp.precio_oferta,0) > 0 then pp.precio_oferta else pp.precio_publico end from public.panel_productos pp where pp.id_producto = p.id_producto),
      'fr', (coalesce(p.cantidad_fraccion,0) > 0 or exists(select 1 from public.productos h where h.id_producto_padre = p.id_producto))) x
    from public.productos p
    where p.estado = 'ACTIVO' and p.id_producto_padre is null
      and (p.nombre ilike '%'||q||'%' or p.codigo_interno ilike '%'||q||'%' or p.codigo_ean ilike '%'||q||'%')
    order by p.nombre limit 40) z), '[]'::jsonb);
end $$;

create or replace function public.panel_deposito_fraccionar(p_id integer) returns jsonb language plpgsql security definer set search_path to public as $$
declare prod record; v_user text := public.panel_quien(); v_nuevo numeric;
begin
  if public.panel_perfil() not in ('absoluta','administrador') or public.panel_perfil() is null then raise exception 'sin acceso'; end if;
  select * into prod from public.productos where id_producto = p_id for update;
  if not found then raise exception 'Producto inexistente'; end if;
  if prod.id_producto_padre is not null then
    select * into prod from public.productos where id_producto = prod.id_producto_padre for update;
    if not found then raise exception 'Producto padre inexistente'; end if;
  end if;
  if coalesce(prod.cantidad_fraccion, 0) <= 0 and not exists (select 1 from public.productos where id_producto_padre = prod.id_producto) then
    raise exception '% no es un producto fraccionable', prod.nombre; end if;
  v_nuevo := coalesce(prod.stock_actual, 0) - 1;
  if v_nuevo < 0 then raise exception 'No hay stock suficiente de % (quedaría en %)', prod.nombre, v_nuevo; end if;
  update public.productos set stock_actual = v_nuevo, stock_confirmado_at = now(), fecha_actualizacion = now() where id_producto = prod.id_producto;
  insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
  values (prod.id_producto, 'SALIDA', 1, v_nuevo, 'FRACCION', 'Depósito (panel)', v_user);
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('STOCK', 'RESTAR_FRACCION', 'Producto '||prod.id_producto||': -1 para fraccionar · Depósito (panel)', v_user);
  return jsonb_build_object('id', prod.id_producto, 's', v_nuevo);
end $$;

create or replace function public.panel_catalogo_lista() returns jsonb language plpgsql stable security definer set search_path to public as $$
begin
  if public.panel_perfil() not in ('absoluta','administrador') or public.panel_perfil() is null then raise exception 'sin acceso'; end if;
  return coalesce((select jsonb_agg(to_jsonb(c) order by c.creado_en desc) from (select id, lista, etiqueta, creado_por, creado_en, vence_en, abierto_en, pedidos from public.catalogos_envio order by creado_en desc limit 20) c), '[]'::jsonb);
end $$;

create or replace function public.panel_catalogo_crear(p_lista text, p_etiqueta text, p_titulo text, p_texto text) returns jsonb language plpgsql security definer set search_path to public as $$
declare r record;
begin
  if public.panel_perfil() not in ('absoluta','administrador') or public.panel_perfil() is null then raise exception 'sin acceso'; end if;
  if p_lista not in ('publico','reventa') then raise exception 'Elegí público o reventa'; end if;
  insert into public.catalogos_envio (lista, titulo, texto, etiqueta, creado_por)
  values (p_lista, nullif(left(coalesce(p_titulo,''),120),''), nullif(left(coalesce(p_texto,''),400),''), nullif(left(coalesce(p_etiqueta,''),80),''), public.panel_quien())
  returning id, vence_en into r;
  return jsonb_build_object('id', r.id, 'vence_en', r.vence_en);
end $$;

create or replace function public.panel_asistente_datos() returns jsonb language plpgsql stable security definer set search_path to public as $$
begin
  if public.panel_perfil() not in ('absoluta','administrador') or public.panel_perfil() is null then raise exception 'sin acceso'; end if;
  return jsonb_build_object(
    'pedidos', (select count(*) from public.ventas where canal = 'WEB' and estado = 'PENDIENTE'),
    'propuestas', (select count(*) from public.propuestas_compra where estado = 'PENDIENTE'),
    'inactivos', (select count(*) from public.productos where estado = 'INACTIVO'),
    'sincosto', (select count(*) from public.productos where estado = 'ACTIVO' and precio_referencia = true),
    'ofvenc', (select count(*) from public.ofertas where activa = true and hasta < now()),
    'negativos', (select count(*) from public.productos where stock_actual < 0),
    'costobajo', (select count(*) from public.v_costos_bajaron),
    'bajo', coalesce((select jsonb_agg(jsonb_build_object('n', nombre, 's', stock_actual, 'm', stock_minimo) order by nombre) from (select nombre, stock_actual, stock_minimo from public.productos where estado = 'ACTIVO' and stock_minimo > 0 and stock_actual <= stock_minimo limit 500) b), '[]'::jsonb),
    'lista', (select count(*) from public.precios pr join lateral (select h.precio_unitario l from public.historial_costos_producto h where h.id_producto = pr.id_producto and h.tipo_fuente = 'lista' order by h.fecha_documento desc nulls last, h.id_historial desc limit 1) u on true
              where u.l > 0 and pr.costo_unitario > 0 and abs(pr.costo_unitario - u.l) / u.l >= 0.001
                and not (abs(pr.costo_unitario / u.l - 1.21) < 0.005 or abs(pr.costo_unitario / u.l - 1/1.21) < 0.005)),
    'margenes', coalesce((select jsonb_agg(jsonb_build_array(categoria, presentacion, margen)) from public.margenes_categoria), '[]'::jsonb),
    'prods', coalesce((select jsonb_agg(jsonb_build_array(p.categoria, p.tipo_fraccion, p.cantidad_fraccion, p.id_producto_padre, case when p.tiene_iva then 21 else 0 end + coalesce(p.percepcion_pct,0) + coalesce(p.retencion_pct,0), pr.costo_unitario, pr.precio_publico))
       from public.productos p join public.precios pr on pr.id_producto = p.id_producto where p.estado = 'ACTIVO' and pr.precio_publico > 0 and pr.costo_unitario > 0), '[]'::jsonb));
end $$;

create or replace function public.panel_escaner(p_c text) returns jsonb language plpgsql stable security definer set search_path to public as $$
declare r record;
begin
  if public.panel_perfil() not in ('absoluta','administrador') or public.panel_perfil() is null then raise exception 'sin acceso'; end if;
  if p_c is null or p_c !~ '^[A-Za-z0-9._-]{1,50}$' then raise exception 'El código tiene caracteres no válidos.'; end if;
  select p.id_producto, p.nombre, p.codigo_interno, p.stock_actual, p.estado, (select pp.precio_publico from public.panel_productos pp where pp.id_producto = p.id_producto) precio
    into r from public.productos p where p.codigo_ean = p_c or p.codigo_interno = p_c limit 1;
  if not found then return jsonb_build_object('c', p_c); end if;
  return jsonb_build_object('c', p_c, 'n', r.nombre, 'ci', r.codigo_interno, 's', r.stock_actual, 'e', r.estado, 'pr', r.precio);
end $$;

revoke all on function public.panel_caja_conf() from public, anon, authenticated;
do $$ declare f text; begin
  foreach f in array array['panel_caja_abrir(text)','panel_caja_datos(text)','panel_caja_anotar(text,numeric,text)','panel_caja_fondo(text,numeric)','panel_caja_pin_nuevo(text,text)','panel_caja_cerrar(text)','panel_deposito_buscar(text)','panel_deposito_fraccionar(integer)','panel_catalogo_lista()','panel_catalogo_crear(text,text,text,text)','panel_asistente_datos()','panel_escaner(text)','panel_caja_ok(text)'] loop
    execute 'revoke all on function public.'||f||' from public, anon'; execute 'grant execute on function public.'||f||' to authenticated';
  end loop; end $$;
