-- Cargar comprobantes propia del panel (Ly 21/12, opción 1).
-- Solo permisos: la casilla "comprobantes" del panel habilita lo mismo que hace el tablero.
-- No cambia cálculos ni efectos. Respaldo de cada función en panel_respaldo_funciones.

-- 1) Tablas que usa la carga (políticas que se suman a las que ya existen).
do $$
declare t text;
begin
  foreach t in array array['comprobantes_compra','items_compra','alias_producto_proveedor','archivos_procesados','historial_costos','historial_costos_producto'] loop
    execute format('drop policy if exists panel_comprobantes on public.%I', t);
    execute format('create policy panel_comprobantes on public.%I for all to authenticated using (public.panel_puede(''comprobantes'')) with check (public.panel_puede(''comprobantes''))', t);
  end loop;
  foreach t in array array['regla_impacto_proveedor','proveedores','cuentas_proveedor','movimientos_cuenta_proveedor','movimientos_stock','ingresos_sin_confirmar','precios','listas_importadas','items_lista_importada','productos'] loop
    execute format('drop policy if exists panel_comprobantes_ver on public.%I', t);
    execute format('create policy panel_comprobantes_ver on public.%I for select to authenticated using (public.panel_puede(''comprobantes''))', t);
  end loop;
end $$;
drop policy if exists panel_comprobantes_costo on public.productos;
create policy panel_comprobantes_costo on public.productos for update to authenticated
  using (public.panel_puede('comprobantes')) with check (public.panel_puede('comprobantes'));
drop policy if exists panel_comprobantes_audita on public.auditoria;
create policy panel_comprobantes_audita on public.auditoria for insert to authenticated
  with check (public.panel_puede('comprobantes'));

-- 2) Archivos del bucket privado "comprobantes" (el tablero los manejaba con la clave de servicio).
drop policy if exists "comprobantes panel ver" on storage.objects;
drop policy if exists "comprobantes panel sube" on storage.objects;
drop policy if exists "comprobantes panel borra" on storage.objects;
create policy "comprobantes panel ver" on storage.objects for select to authenticated
  using (bucket_id = 'comprobantes' and (public.es_admin() or public.panel_puede('comprobantes')));
create policy "comprobantes panel sube" on storage.objects for insert to authenticated
  with check (bucket_id = 'comprobantes' and (public.es_admin() or public.panel_puede('comprobantes')));
create policy "comprobantes panel borra" on storage.objects for delete to authenticated
  using (bucket_id = 'comprobantes' and (public.es_admin() or public.panel_puede('comprobantes')));

-- 3) Las 4 funciones que aprueban, corrigen, editan o imputan: aceptan también la casilla del panel.
do $$
declare r record; d text; n text;
begin
  for r in select p.oid, p.proname from pg_proc p join pg_namespace s on s.oid = p.pronamespace
           where s.nspname = 'public' and p.proname in ('aprobar_comprobante','corregir_impacto_comprobante','editar_comprobante_aprobado','aplicar_cta_cte') loop
    d := pg_get_functiondef(r.oid);
    insert into public.panel_respaldo_funciones(nombre, def, fecha) values (r.proname || ' (antes de carga panel)', d, now());
    n := replace(d, 'if not public.es_admin() then', 'if not (public.es_admin() or public.panel_puede(''comprobantes'')) then');
    if n = d then raise exception 'No encontré la guardia en %', r.proname; end if;
    execute n;
  end loop;
  -- Guardia de precios: la recalculación que hace la aprobación (función del sistema) también vale con la casilla.
  select p.oid into r from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = 'guardia_campos_precios';
  d := pg_get_functiondef(r.oid);
  insert into public.panel_respaldo_funciones(nombre, def, fecha) values ('guardia_campos_precios (antes de carga panel)', d, now());
  n := replace(d, 'if auth.uid() is null or public.es_admin() then return new; end if;', 'if auth.uid() is null or public.es_admin() or public.panel_puede(''comprobantes'') then return new; end if;');
  if n = d then raise exception 'No encontré la guardia de precios'; end if;
  execute n;
end $$;

-- 4) (migración panel_carga_comprobantes_stock) Marca panel.carga en las 4 funciones y el ingreso de stock la acepta.
--    aprobar/corregir/editar/aplicar_cta_cte: después de la guardia, perform set_config('panel.carga','1',true);
--    ingresar_mercaderia: if not (tiene_permiso('ingreso') or (current_setting('panel.carga',true)='1' and panel_puede('comprobantes')))

-- 5) (migración panel_carga_borrar) panel_borrar_comprobante y panel_borrar_comprobante_previa:
--    controlan la casilla y llaman a borrar_comprobante / borrar_comprobante_previa (sin cambios).
