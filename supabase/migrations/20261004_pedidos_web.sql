-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261004233103 ('pedidos_web'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

alter table public.ventas
  add column if not exists id_medio_pedido integer references public.medios_pago(id_medio),
  add column if not exists nota_pedido text;
create index if not exists ventas_id_medio_pedido_idx on public.ventas (id_medio_pedido);

create or replace function public.crear_pedido(p_items jsonb, p_id_medio integer, p_nota text default null)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid(); v_cli integer; v_id integer; v_user text; it jsonb; prod record;
  v_cant numeric; v_precio numeric; v_imp numeric; v_total numeric := 0; v_nuevo numeric;
begin
  if v_uid is null then raise exception 'Tenés que iniciar sesión para hacer un pedido'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'El carrito está vacío'; end if;
  if not exists (select 1 from public.medios_pago where id_medio = p_id_medio and activo) then raise exception 'Elegí un medio de pago válido'; end if;

  select coalesce(p.nombre, u.email) into v_user from auth.users u left join public.perfiles p on p.id = u.id where u.id = v_uid;
  select id_cliente into v_cli from public.clientes where user_id = v_uid;
  if v_cli is null then
    insert into public.clientes (nombre, email, user_id)
    select coalesce(p.nombre, u.email), u.email, u.id from auth.users u left join public.perfiles p on p.id = u.id where u.id = v_uid
    returning id_cliente into v_cli;
  end if;

  insert into public.ventas (operacion_id, id_cliente, usuario_responsable, canal, estado, id_medio_pedido, nota_pedido)
  values ('W-' || to_char(now() at time zone 'America/Argentina/Buenos_Aires','YYMMDDHH24MISS') || '-' || substr(gen_random_uuid()::text,1,4),
          v_cli, v_user, 'WEB', 'PENDIENTE', p_id_medio, nullif(trim(p_nota),''))
  returning id_venta into v_id;

  for it in select * from jsonb_array_elements(p_items) loop
    v_cant := (it->>'cantidad')::numeric;
    select * into prod from public.productos where id_producto = (it->>'id_producto')::integer and estado = 'ACTIVO' and visible_web for update;
    if not found then raise exception 'Un producto del carrito ya no está disponible'; end if;
    if v_cant is null or v_cant <= 0 then raise exception 'Cantidad inválida en %', prod.nombre; end if;
    if not prod.es_fraccion and v_cant <> trunc(v_cant) then raise exception '% se vende por unidad entera', prod.nombre; end if;
    if prod.stock_actual < v_cant then raise exception 'No hay stock suficiente de % (disponible: %)', prod.nombre, prod.stock_actual; end if;
    select coalesce(
      (select o.precio_oferta from public.ofertas o where o.id_producto = prod.id_producto and o.activa and o.desde <= now() and (o.hasta is null or o.hasta > now()) order by o.desde desc limit 1),
      (select pr.precio_publico from public.precios pr where pr.id_producto = prod.id_producto)) into v_precio;
    if v_precio is null then raise exception '% no tiene precio', prod.nombre; end if;
    v_imp := round(v_cant * v_precio, 2);
    insert into public.items_venta (id_venta, id_producto, cantidad, precio_unitario, importe_total) values (v_id, prod.id_producto, v_cant, v_precio, v_imp);
    v_nuevo := prod.stock_actual - v_cant;
    update public.productos set stock_actual = v_nuevo, fecha_actualizacion = now() where id_producto = prod.id_producto;
    insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
    values (prod.id_producto, 'SALIDA', v_cant, v_nuevo, 'PEDIDO_WEB', v_id::text, v_user);
    v_total := v_total + v_imp;
  end loop;
  update public.ventas set subtotal = v_total, total = v_total where id_venta = v_id;
  return v_id;
end $$;

create or replace function public.cambiar_estado_pedido(p_id_venta integer, p_estado text, p_motivo text default null)
returns void language plpgsql security definer set search_path = public as $$
declare v record; it record; v_user text; v_nuevo numeric;
begin
  if not public.es_staff() then raise exception 'No autorizado'; end if;
  select * into v from public.ventas where id_venta = p_id_venta and canal = 'WEB' for update;
  if not found then raise exception 'Pedido inexistente'; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from public.perfiles where id = auth.uid();

  if p_estado = 'PAGADA' and v.estado = 'PENDIENTE' then
    if v.id_medio_pedido is not null then
      insert into public.pagos (id_venta, id_medio, monto) values (v.id_venta, v.id_medio_pedido, v.total);
    end if;
    update public.ventas set estado = 'PAGADA' where id_venta = v.id_venta;
  elsif p_estado = 'ENTREGADA' and v.estado in ('PENDIENTE','PAGADA') then
    update public.ventas set estado = 'ENTREGADA' where id_venta = v.id_venta;
  elsif p_estado = 'ANULADA' and v.estado in ('PENDIENTE','PAGADA') then
    for it in select id_producto, cantidad from public.items_venta where id_venta = v.id_venta loop
      update public.productos set stock_actual = stock_actual + it.cantidad, fecha_actualizacion = now()
        where id_producto = it.id_producto returning stock_actual into v_nuevo;
      insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
      values (it.id_producto, 'ENTRADA', it.cantidad, v_nuevo, 'ANULACION_PEDIDO', v.id_venta::text, v_user);
    end loop;
    update public.ventas set estado = 'ANULADA', motivo_anulacion = nullif(trim(p_motivo),'') where id_venta = v.id_venta;
  else
    raise exception 'No se puede pasar de % a %', v.estado, p_estado;
  end if;
end $$;

revoke all on function public.crear_pedido(jsonb, integer, text) from public, anon;
revoke all on function public.cambiar_estado_pedido(integer, text, text) from public, anon;
grant execute on function public.crear_pedido(jsonb, integer, text) to authenticated;
grant execute on function public.cambiar_estado_pedido(integer, text, text) to authenticated;

-- los clientes pueden ver los medios de pago activos para elegir (ya existía policy para authenticated);
