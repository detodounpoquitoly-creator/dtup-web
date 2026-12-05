-- Ly (05/12): IVA y percepciones van sobre el NETO (costo base − descuento), como en la factura.
-- Antes: Y = X·(1 − D% + I% + IB% + PI%)   (impuestos sobre el costo de lista, inflaba Y cuando había descuento)
-- Ahora: Y = X·(1 − D%)·(1 + I% + IB% + PI%) = mismo resultado que calcular() en lib/calculos-costos.ts.
-- Sin descuento da igual que antes. Solo cambia la línea de v_y; el resto de la función queda idéntico.
-- No recalcula nada al correrla: los productos con descuento cambian recién en su próximo recálculo.

create or replace function public.recalcular_producto(p_id integer)
 returns numeric
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  p      record;
  v_x    numeric;
  v_y    numeric;
  v_m    numeric;
  v_cat  text;
  v_pres text;
  v_iva  numeric;
  v_pub  numeric;
  v_rev  numeric;
  h      record;
  v_c    numeric;
  v_mh   numeric;
  v_ph   numeric;
  v_rh   numeric;
begin
  select * into p from productos where id_producto = p_id;
  if not found then return null; end if;

  v_x   := coalesce(p.costo_base, 0);
  v_cat := norm_cat(p.categoria);
  if v_x <= 0 then return 0; end if;

  if p.id_producto_padre is not null then
    -- Hijo: su Total ya viene prorrateado del padre (Y padre / contenido × fracción).
    v_y := round(v_x, 2);
  else
    v_iva := coalesce(p.iva_pct, case when p.tiene_iva then 21 else 0 end);
    -- Neto = X − descuento; impuestos sobre el neto.
    v_y := round(v_x * (1 - coalesce(p.descuento_pct, 0) / 100)
                     * (1 + v_iva / 100
                          + coalesce(p.percepcion_pct, 0) / 100
                          + coalesce(p.retencion_pct, 0) / 100), 2);
  end if;
  if v_y <= 0 then return 0; end if;

  -- Margen: entero -> fila "No"; fraccionado -> x<cantidad> y, si no existe, su tipo.
  v_m := null;
  if coalesce(p.es_fraccion, false) then
    if p.cantidad_fraccion is not null and p.cantidad_fraccion > 0 then
      v_pres := 'x' || (p.cantidad_fraccion::text);
      select margen into v_m
        from margenes_categoria
       where norm_cat(categoria) = v_cat
         and lower(trim(presentacion)) = lower(v_pres)
       limit 1;
    end if;
    if v_m is null and nullif(trim(coalesce(p.tipo_fraccion, '')), '') is not null then
      select margen into v_m
        from margenes_categoria
       where norm_cat(categoria) = v_cat
         and lower(trim(presentacion)) = lower(trim(p.tipo_fraccion))
       limit 1;
    end if;
  else
    select margen into v_m
      from margenes_categoria
     where norm_cat(categoria) = v_cat and presentacion = 'No'
     limit 1;
  end if;

  if v_m is not null then
    v_pub := ceil(round(v_y * (1 + v_m / 100), 6) / 100) * 100;
    v_rev := ceil(round(v_pub * (case when v_cat = 'articulo' then 87 else 93 end) / 100, 6) / 100) * 100;
    update precios
       set costo_unitario = v_y, precio_publico = v_pub, precio_reventa = v_rev, fecha_actualizacion = now()
     where id_producto = p_id;
    if not found then
      insert into precios (id_producto, costo_unitario, precio_publico, precio_reventa)
      values (p_id, v_y, v_pub, v_rev);
    end if;
  else
    update precios set costo_unitario = v_y, fecha_actualizacion = now() where id_producto = p_id;
    if not found then
      insert into precios (id_producto, costo_unitario) values (p_id, v_y);
    end if;
  end if;

  -- Hijos fraccionados: Total del padre / contenido × fracción; precio con el margen del hijo.
  if p.cantidad_fraccion is not null and p.cantidad_fraccion > 0 then
    for h in
      select id_producto, categoria, tipo_fraccion, cantidad_fraccion
        from productos
       where id_producto_padre = p_id
    loop
      if coalesce(h.cantidad_fraccion, 0) > 0 then
        v_c := round(v_y / p.cantidad_fraccion * h.cantidad_fraccion, 2);
        update productos set costo_base = v_c where id_producto = h.id_producto;

        v_mh := null;
        v_pres := 'x' || (h.cantidad_fraccion::text);
        select margen into v_mh
          from margenes_categoria
         where norm_cat(categoria) = norm_cat(h.categoria)
           and lower(trim(presentacion)) = lower(v_pres)
         limit 1;
        if v_mh is null and nullif(trim(coalesce(h.tipo_fraccion, '')), '') is not null then
          select margen into v_mh
            from margenes_categoria
           where norm_cat(categoria) = norm_cat(h.categoria)
             and lower(trim(presentacion)) = lower(trim(h.tipo_fraccion))
           limit 1;
        end if;

        if v_mh is not null then
          v_ph := ceil(round(v_c * (1 + v_mh / 100), 6) / 100) * 100;
          v_rh := ceil(round(v_ph * (case when norm_cat(h.categoria) = 'articulo' then 87 else 93 end) / 100, 6) / 100) * 100;
          update precios
             set costo_unitario = v_c, precio_publico = v_ph, precio_reventa = v_rh, fecha_actualizacion = now()
           where id_producto = h.id_producto;
          if not found then
            insert into precios (id_producto, costo_unitario, precio_publico, precio_reventa)
            values (h.id_producto, v_c, v_ph, v_rh);
          end if;
        else
          update precios set costo_unitario = v_c, fecha_actualizacion = now() where id_producto = h.id_producto;
        end if;
      end if;
    end loop;
  end if;

  return v_y;
end $function$;
