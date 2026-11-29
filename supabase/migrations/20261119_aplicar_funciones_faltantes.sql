-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261119050829 ('aplicar_funciones_faltantes'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

CREATE OR REPLACE FUNCTION public.actualizar_comprobante(
  p_id integer, p_upd jsonb, p_corrige boolean, p_cta boolean, p_stock boolean, p_usuario text, p_motivo text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
declare
  corr jsonb := '{}'::jsonb;
begin
  perform 1 from comprobantes_compra where id_comprobante = p_id;
  if not found then raise exception 'Comprobante inexistente'; end if;

  if p_corrige then
    corr := corregir_impacto_comprobante(p_id, p_cta, p_stock, p_usuario, p_motivo);
  end if;

  if p_upd is not null and p_upd <> '{}'::jsonb then
    update comprobantes_compra c set
      fecha_comprobante    = case when p_upd ? 'fecha_comprobante'    then (p_upd->>'fecha_comprobante')::date    else c.fecha_comprobante end,
      tipo_comprobante     = case when p_upd ? 'tipo_comprobante'     then p_upd->>'tipo_comprobante'             else c.tipo_comprobante end,
      numero_comprobante   = case when p_upd ? 'numero_comprobante'   then p_upd->>'numero_comprobante'           else c.numero_comprobante end,
      subtotal             = case when p_upd ? 'subtotal'             then (p_upd->>'subtotal')::numeric          else c.subtotal end,
      total_iva            = case when p_upd ? 'total_iva'            then (p_upd->>'total_iva')::numeric         else c.total_iva end,
      total_percepciones   = case when p_upd ? 'total_percepciones'   then (p_upd->>'total_percepciones')::numeric else c.total_percepciones end,
      total_comprobante    = case when p_upd ? 'total_comprobante'    then (p_upd->>'total_comprobante')::numeric else c.total_comprobante end,
      estado               = case when p_upd ? 'estado'               then p_upd->>'estado'                       else c.estado end,
      nota_revision        = case when p_upd ? 'nota_revision'        then p_upd->>'nota_revision'                else c.nota_revision end
    where c.id_comprobante = p_id;
  end if;

  return corr;
end $$;

REVOKE EXECUTE ON FUNCTION public.actualizar_comprobante(integer, jsonb, boolean, boolean, boolean, text, text) FROM anon, authenticated, public;
GRANT EXECUTE ON FUNCTION public.actualizar_comprobante(integer, jsonb, boolean, boolean, boolean, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.marcar_archivo_impactado(p_id_comprobante integer, p_id_movimiento_cc integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT (public.es_admin() OR public.tiene_permiso('compras')) THEN
    RAISE EXCEPTION 'No autorizado para marcar comprobantes como impactados';
  END IF;
  UPDATE public.archivos_procesados
     SET estado = 'impactado',
         id_movimiento_cc = COALESCE(p_id_movimiento_cc, id_movimiento_cc)
   WHERE id_comprobante = p_id_comprobante;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.marcar_archivo_impactado(integer, integer) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.marcar_archivo_impactado(integer, integer) TO authenticated, service_role;
