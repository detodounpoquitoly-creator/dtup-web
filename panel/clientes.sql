alter table public.clientes add column if not exists direccion varchar(200);
alter table public.clientes add column if not exists lista varchar(10) not null default 'publico';
do $$ begin if not exists (select 1 from pg_constraint where conname='clientes_lista_chk') then alter table public.clientes add constraint clientes_lista_chk check (lista in ('publico','reventa')); end if; end $$;

create or replace function public.panel_clientes(p_q text) returns jsonb language plpgsql stable security definer set search_path to public as $$
declare q text := trim(coalesce(p_q,''));
begin
  if public.panel_perfil() not in ('absoluta','administrador') or public.panel_perfil() is null then raise exception 'sin acceso'; end if;
  return coalesce((select jsonb_agg(x order by x->>'n') from (
    select jsonb_build_object('id', c.id_cliente, 'n', c.nombre, 't', c.telefono, 'd', c.direccion, 'l', c.lista, 'e', c.estado,
      'k', (select count(*) from public.ventas v where v.id_cliente = c.id_cliente and v.estado <> 'ANULADA'),
      'u', (select max(v.fecha_venta) from public.ventas v where v.id_cliente = c.id_cliente and v.estado <> 'ANULADA'),
      'tot', (select coalesce(sum(v.total),0) from public.ventas v where v.id_cliente = c.id_cliente and v.estado <> 'ANULADA')) x
    from public.clientes c
    where c.estado = 'ACTIVO' and (q = '' or c.nombre ilike '%'||q||'%' or c.telefono ilike '%'||q||'%' or c.direccion ilike '%'||q||'%')
    order by c.nombre limit 300) z), '[]'::jsonb);
end $$;

create or replace function public.panel_cliente_guardar(p_id integer, p_nombre text, p_tel text, p_dir text, p_lista text) returns jsonb language plpgsql security definer set search_path to public as $$
declare v_id integer; v_user text := public.panel_quien();
begin
  if public.panel_perfil() not in ('absoluta','administrador') or public.panel_perfil() is null then raise exception 'sin acceso'; end if;
  if trim(coalesce(p_nombre,'')) = '' then raise exception 'Falta el nombre del cliente'; end if;
  if p_lista not in ('publico','reventa') then raise exception 'Elegí público o reventa'; end if;
  if p_id is null then
    insert into public.clientes (nombre, telefono, direccion, lista) values (left(trim(p_nombre),120), nullif(left(trim(coalesce(p_tel,'')),40),''), nullif(left(trim(coalesce(p_dir,'')),200),''), p_lista) returning id_cliente into v_id;
    insert into public.auditoria (modulo, accion, descripcion, usuario_responsable) values ('CLIENTES','CREAR','Cliente '||v_id||': '||left(trim(p_nombre),120)||' (panel)', v_user);
  else
    update public.clientes set nombre = left(trim(p_nombre),120), telefono = nullif(left(trim(coalesce(p_tel,'')),40),''), direccion = nullif(left(trim(coalesce(p_dir,'')),200),''), lista = p_lista where id_cliente = p_id returning id_cliente into v_id;
    if v_id is null then raise exception 'Cliente inexistente'; end if;
    insert into public.auditoria (modulo, accion, descripcion, usuario_responsable) values ('CLIENTES','EDITAR','Cliente '||v_id||' (panel)', v_user);
  end if;
  return jsonb_build_object('id', v_id);
end $$;

create or replace function public.panel_cliente_compras(p_id integer) returns jsonb language plpgsql stable security definer set search_path to public as $$
begin
  if public.panel_perfil() not in ('absoluta','administrador') or public.panel_perfil() is null then raise exception 'sin acceso'; end if;
  return coalesce((select jsonb_agg(x order by (x->>'id')::int desc) from (
    select jsonb_build_object('id', v.id_venta, 'fecha', v.fecha_venta, 'total', v.total, 'estado', v.estado, 'canal', v.canal,
      'items', (select jsonb_agg(jsonb_build_object('nombre', p.nombre, 'cant', i.cantidad) order by i.id_producto) from public.items_venta i join public.productos p on p.id_producto = i.id_producto where i.id_venta = v.id_venta)) x
    from public.ventas v where v.id_cliente = p_id order by v.id_venta desc limit 200) z), '[]'::jsonb);
end $$;

-- Ventas del panel: ahora con cliente (opcional) y datos para el ticket.
drop function if exists public.panel_crear_venta(text, integer, jsonb);
create or replace function public.panel_crear_venta(p_tipo text, p_id_medio integer, p_items jsonb, p_cliente integer default null)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
declare v_id integer; v_user text; it jsonb; prod record; v_cant numeric; v_precio numeric; v_imp numeric; v_total numeric := 0; v_nuevo numeric; v_perfil text;
begin
  v_perfil := public.panel_perfil();
  if v_perfil is null then raise exception 'sin acceso'; end if;
  if p_tipo not in ('publico','reventa') then raise exception 'Tipo de precio inválido'; end if;
  if p_tipo = 'reventa' and v_perfil = 'vendedor_a' then raise exception 'Vendedor A vende solo a precio público'; end if;
  if p_cliente is not null then
    if v_perfil not in ('absoluta','administrador') then raise exception 'sin acceso'; end if;
    if not exists (select 1 from public.clientes c where c.id_cliente = p_cliente and c.estado = 'ACTIVO') then raise exception 'Cliente inexistente'; end if;
  end if;
  if not exists (select 1 from public.medios_pago m where m.id_medio = p_id_medio and m.activo) then raise exception 'Medio de pago inválido'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 200 then
    raise exception 'La venta no tiene productos';
  end if;
  v_user := public.panel_quien();
  insert into public.ventas (operacion_id, id_cliente, usuario_responsable, canal, nota_pedido)
  values ('V-' || to_char(now() at time zone 'America/Argentina/Buenos_Aires','YYMMDDHH24MISS') || '-' || substr(gen_random_uuid()::text,1,4),
          p_cliente, v_user, 'MOSTRADOR', case when p_tipo = 'reventa' then 'Precio reventa' else null end)
  returning id_venta into v_id;
  for it in select * from jsonb_array_elements(p_items) loop
    v_cant := (it->>'cant')::numeric;
    select * into prod from public.productos where id_producto = (it->>'id')::integer and estado = 'ACTIVO' for update;
    if not found then raise exception 'Producto inexistente o inactivo'; end if;
    if v_cant is null or v_cant <= 0 or v_cant > 9999 then raise exception 'Cantidad inválida en %', prod.nombre; end if;
    if not prod.es_fraccion and v_cant <> trunc(v_cant) then raise exception '% se vende por unidad entera', prod.nombre; end if;
    if p_tipo = 'reventa' then
      select pr.precio_reventa into v_precio from public.precios pr where pr.id_producto = prod.id_producto;
    else
      select coalesce(
        (select o.precio_oferta from public.ofertas o where o.id_producto = prod.id_producto and o.activa and o.desde <= now()
           and (o.hasta is null or o.hasta > now()) order by o.desde desc limit 1),
        (select pr.precio_publico from public.precios pr where pr.id_producto = prod.id_producto)) into v_precio;
    end if;
    if v_precio is null or v_precio <= 0 then raise exception '% no tiene precio cargado', prod.nombre; end if;
    v_imp := round(v_cant * v_precio, 2);
    insert into public.items_venta (id_venta, id_producto, cantidad, precio_unitario, importe_total)
    values (v_id, prod.id_producto, v_cant, v_precio, v_imp);
    v_nuevo := prod.stock_actual - v_cant;
    update public.productos set stock_actual = v_nuevo, fecha_actualizacion = now() where id_producto = prod.id_producto;
    insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
    values (prod.id_producto, 'SALIDA', v_cant, v_nuevo, 'VENTA', v_id::text, v_user);
    v_total := v_total + v_imp;
  end loop;
  update public.ventas set subtotal = v_total, total = v_total where id_venta = v_id;
  insert into public.pagos (id_venta, id_medio, monto) values (v_id, p_id_medio, v_total);
  return jsonb_build_object('id', v_id, 'total', v_total);
end $function$;
revoke all on function public.panel_crear_venta(text,integer,jsonb,integer) from public, anon;
grant execute on function public.panel_crear_venta(text,integer,jsonb,integer) to authenticated;

do $$ declare f text; begin
  foreach f in array array['panel_clientes(text)','panel_cliente_guardar(integer,text,text,text,text)','panel_cliente_compras(integer)'] loop
    execute 'revoke all on function public.'||f||' from public, anon'; execute 'grant execute on function public.'||f||' to authenticated';
  end loop; end $$;

create or replace function public.panel_ventas(p_todas boolean default false) returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare v_perfil text := public.panel_perfil(); v_user text := public.panel_quien(); v_todas boolean;
begin
  if v_perfil is null then raise exception 'sin acceso'; end if;
  v_todas := coalesce(p_todas,false) and v_perfil in ('absoluta','administrador');
  return coalesce((select jsonb_agg(x order by (x->>'id')::int desc) from (
    select jsonb_build_object('id', v.id_venta, 'fecha', v.fecha_venta, 'total', v.total, 'estado', v.estado, 'usuario', v.usuario_responsable,
      'tipo', case when v.nota_pedido = 'Precio reventa' then 'reventa' else 'publico' end,
      'medio', (select string_agg(m.nombre, ', ') from public.pagos pg join public.medios_pago m on m.id_medio = pg.id_medio where pg.id_venta = v.id_venta),
      'cli', (select jsonb_build_object('n', c.nombre, 't', c.telefono, 'd', c.direccion) from public.clientes c where c.id_cliente = v.id_cliente),
      'items', (select jsonb_agg(jsonb_build_object('nombre', p.nombre, 'cant', i.cantidad, 'precio', i.precio_unitario, 'tf', case when p.es_fraccion then p.tipo_fraccion end) order by i.id_producto)
                from public.items_venta i join public.productos p on p.id_producto = i.id_producto where i.id_venta = v.id_venta)) x
    from public.ventas v
    where v.canal = 'MOSTRADOR' and (v_todas or v.usuario_responsable = v_user)
    order by v.id_venta desc limit 200) s), '[]'::jsonb);
end $function$;
