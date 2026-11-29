-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261112194405 ('seguridad_search_path_funciones'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

ALTER FUNCTION public.cargar_envio(integer, numeric) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.marcar_envio_cobrado(integer, text) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.confirmar_pago_envio(integer, text) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.cargar_comprobante_compra(jsonb) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.cargar_lote_comprobantes(jsonb) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.cargar_comprobante_json(text, text, jsonb, text) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.resolver_comprobante(integer, text, text, boolean, boolean) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.resolver_comprobante(integer, text, text) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.calc_imputa_cta_cte() SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.validar_costos_producto(integer) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.validar_todos_costos() SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.obtener_saldo_proveedor(integer) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.obtener_movimientos_proveedor(integer, integer, integer) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.obtener_historial_precios_producto(integer, integer) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.obtener_cambios_recientes_costos(integer) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.vincular_duplicados(integer, text, integer, integer) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.clasificar_documento(integer, text, date, text, numeric, boolean, date) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.corregir_impacto_comprobante(integer, boolean, boolean, text, text) SET search_path = public, extensions, pg_temp;
ALTER FUNCTION public.fijar_accion_proveedor_tipo(integer, text, text, text, text, text) SET search_path = public, extensions, pg_temp;
