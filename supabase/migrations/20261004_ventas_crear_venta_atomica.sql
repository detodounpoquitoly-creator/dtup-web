-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261004110609 ('ventas_crear_venta_atomica'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create or replace view public.panel_productos as
select p.id_producto, p.codigo_interno, p.nombre, p.marca, p.categoria, p.es_fraccion, p.tipo_fraccion,
       p.stock_actual, p.stock_minimo, p.estado, p.visible_web, pr.precio_publico, pr.precio_reventa,
       (select o.precio_oferta from public.ofertas o
         where o.id_producto = p.id_producto and o.activa and o.desde <= now()
           and (o.hasta is null or o.hasta > now()) order by o.desde desc limit 1) as precio_oferta
from public.productos p left join public.precios pr on pr.id_producto = p.id_producto
where public.es_staff();

insert into public.medios_pago (nombre, tipo) values
 ('Efectivo','EFECTIVO'),('Transferencia','TRANSFERENCIA'),('Débito','TARJETA'),('Crédito','TARJETA'),('Mercado Pago','BILLETERA')
on conflict (nombre) do nothing;

create or replace function public.crear_venta(p_id_cliente integer, p_items jsonb, p_pagos jsonb default '[]'::jsonb)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_id integer; v_user text; it jsonb; pg jsonb; prod record;
  v_cant numeric; v_precio numeric; v_imp numeric; v_total numeric := 0; v_pagado numeric := 0; v_nuevo numeric;
begin
  if not public.es_staff() then raise exception 'No autorizado'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La venta no tiene productos';
  end if;
  select coalesce(nombre, auth.uid()::text) into v_user from public.perfiles where id = auth.uid();

  insert into public.ventas (operacion_id, id_cliente, usuario_responsable, canal)
  values ('V-' || to_char(now() at time zone 'America/Argentina/Buenos_Aires','YYMMDDHH24MISS') || '-' || substr(gen_random_uuid()::text,1,4),
          p_id_cliente, v_user, 'MOSTRADOR')
  returning id_venta into v_id;

  for it in select * from jsonb_array_elements(p_items) loop
    v_cant := (it->>'cantidad')::numeric;
    select * into prod from public.productos where id_producto = (it->>'id_producto')::integer and estado = 'ACTIVO' for update;
    if not found then raise exception 'Producto inexistente o inactivo'; end if;
    if v_cant is null or v_cant <= 0 then raise exception 'Cantidad inválida en %', prod.nombre; end if;
    if not prod.es_fraccion and v_cant <> trunc(v_cant) then raise exception '% se vende por unidad entera', prod.nombre; end if;
    if prod.stock_actual < v_cant then raise exception 'Stock insuficiente de % (hay %)', prod.nombre, prod.stock_actual; end if;

    select coalesce(
      (select o.precio_oferta from public.ofertas o where o.id_producto = prod.id_producto and o.activa and o.desde <= now()
         and (o.hasta is null or o.hasta > now()) order by o.desde desc limit 1),
      (select pr.precio_publico from public.precios pr where pr.id_producto = prod.id_producto)) into v_precio;
    if v_precio is null then raise exception '% no tiene precio cargado', prod.nombre; end if;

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

  if p_pagos is not null and jsonb_typeof(p_pagos) = 'array' and jsonb_array_length(p_pagos) > 0 then
    for pg in select * from jsonb_array_elements(p_pagos) loop
      insert into public.pagos (id_venta, id_medio, monto, referencia_externa)
      values (v_id, (pg->>'id_medio')::integer, (pg->>'monto')::numeric, pg->>'referencia');
      v_pagado := v_pagado + (pg->>'monto')::numeric;
    end loop;
    if round(v_pagado,2) <> round(v_total,2) then raise exception 'Los pagos (%) no coinciden con el total (%)', v_pagado, v_total; end if;
  end if;
  return v_id;
end $$;

revoke all on function public.crear_venta(integer, jsonb, jsonb) from public, anon;
grant execute on function public.crear_venta(integer, jsonb, jsonb) to authenticated;
