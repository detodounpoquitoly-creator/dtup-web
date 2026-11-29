-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261112093547 ('seguridad_revocar_anon'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

REVOKE EXECUTE ON FUNCTION public.archivar_pedido(integer, boolean) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.borrar_pedido(integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.corregir_impacto_comprobante(integer, boolean, boolean, text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.fijar_accion_proveedor_tipo(integer, text, text, text, text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.vincular_duplicados(integer, text, integer, integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.metricas_crecimiento(integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.lista_referidos() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.proteger_perfil() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.crear_pedido(jsonb, integer, text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public._referido_pct() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.referidos_por_estado_venta() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.archivar_pedido(integer, boolean) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.borrar_pedido(integer) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.corregir_impacto_comprobante(integer, boolean, boolean, text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.fijar_accion_proveedor_tipo(integer, text, text, text, text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.vincular_duplicados(integer, text, integer, integer) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.metricas_crecimiento(integer) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lista_referidos() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.proteger_perfil() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.crear_pedido(jsonb, integer, text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public._referido_pct() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.referidos_por_estado_venta() TO authenticated, service_role;
