-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261011223625 ('aprobacion_comprobantes'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

alter table public.comprobantes_compra
  add column if not exists nota_revision text,
  add column if not exists aprobado_por text,
  add column if not exists fecha_aprobacion timestamp;

create or replace function public.revision_comprobantes(p_estados text[] default array['CARGADO','REVISAR'])
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  return coalesce((
    select jsonb_agg(row_to_json(t) order by t.fecha_comprobante desc, t.id_comprobante desc)
    from (
      select c.id_comprobante, c.estado, c.tipo_comprobante, c.numero_comprobante, c.fecha_comprobante,
             c.subtotal, c.total_iva, c.total_percepciones, c.total_comprobante, c.nota_revision,
             p.razon_social as proveedor, p.cuit as proveedor_cuit,
             (select a.id_archivo_drive from archivos_procesados a where a.id_comprobante = c.id_comprobante limit 1) as id_archivo_drive,
             (select a.nombre from archivos_procesados a where a.id_comprobante = c.id_comprobante limit 1) as nombre_archivo,
             (select coalesce(jsonb_agg(jsonb_build_object('id_item', i.id_item, 'codigo', i.codigo_proveedor,
                'descripcion', i.descripcion_original, 'cantidad', i.cantidad, 'precio', i.precio_unitario,
                'dto', i.descuento_pct, 'importe', i.importe_total) order by i.id_item), '[]'::jsonb)
              from items_compra i where i.id_comprobante = c.id_comprobante) as items
      from comprobantes_compra c
      left join proveedores p on p.id_proveedor = c.id_proveedor
      where c.estado = any(p_estados)
    ) t
  ), '[]'::jsonb);
end $$;

create or replace function public.resolver_comprobante(p_id integer, p_accion text, p_nota text default null)
returns text
language plpgsql
security definer
set search_path to 'public'
as $$
declare v_user text; v_estado text;
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  if p_accion not in ('APROBAR','REVISAR') then raise exception 'Accion invalida'; end if;
  select estado into v_estado from comprobantes_compra where id_comprobante = p_id for update;
  if not found then raise exception 'Comprobante inexistente'; end if;
  if v_estado not in ('CARGADO','REVISAR') then raise exception 'El comprobante ya esta en estado %', v_estado; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from perfiles where id = auth.uid();
  update comprobantes_compra
     set estado = case when p_accion = 'APROBAR' then 'APROBADO' else 'REVISAR' end,
         nota_revision = nullif(trim(coalesce(p_nota, '')), ''),
         aprobado_por = case when p_accion = 'APROBAR' then v_user else aprobado_por end,
         fecha_aprobacion = case when p_accion = 'APROBAR' then now() else fecha_aprobacion end
   where id_comprobante = p_id;
  return case when p_accion = 'APROBAR' then 'APROBADO' else 'REVISAR' end;
end $$;

revoke all on function public.revision_comprobantes(text[]) from public, anon;
revoke all on function public.resolver_comprobante(integer, text, text) from public, anon;
grant execute on function public.revision_comprobantes(text[]) to authenticated;
grant execute on function public.resolver_comprobante(integer, text, text) to authenticated;
