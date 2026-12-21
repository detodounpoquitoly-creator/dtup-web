-- Pantalla Proveedores del panel (Ly 21/12, dibujo "Proveedor • NOMBRE"): ficha con datos, Lista y Web
-- (fuente y tipo de costo con %), Actualizar On/Off, recordatorio cada N días y cuenta corriente.
-- Arranca con lo que Ly cargó en la prueba paralela (prueba.proveedores); el esquema prueba no se toca.

insert into public.panel_respaldo_funciones (nombre, def)
select 'panel_secciones_def (antes de proveedores)', pg_get_functiondef('public.panel_secciones_def(text)'::regprocedure);

create or replace function public.panel_secciones_def(p text)
 returns text[] language sql immutable set search_path to ''
as $f$
  select case p
    when 'absoluta' then array['notas','vender','tickets','catalogo','clientes','stock','etiquetas','mostrador','deposito','comprobantes','proveedores','asistente','usuarios']
    when 'administrador' then array['notas','vender','tickets','catalogo','clientes','stock','etiquetas','mostrador','comprobantes','proveedores','asistente']
    when 'vendedor_b' then array['notas','vender','tickets','stock']
    when 'vendedor_a' then array['notas','vender','tickets']
    else array[]::text[] end;
$f$;

create table if not exists public.panel_proveedor_ficha (
  id_proveedor integer primary key references public.proveedores(id_proveedor),
  alta date,
  lista_on boolean not null default false,
  lista_fuente text not null default 'link' check (lista_fuente in ('link','archivo')),
  lista_link text,
  lista_iva_con boolean not null default false, lista_iva_pct numeric,
  lista_piibb_con boolean not null default false, lista_piibb_pct numeric,
  lista_piva_con boolean not null default false, lista_piva_pct numeric,
  web_on boolean not null default false,
  web_link text, web_usuario text,
  web_iva_con boolean not null default false, web_iva_pct numeric,
  web_piibb_con boolean not null default false, web_piibb_pct numeric,
  web_piva_con boolean not null default false, web_piva_pct numeric,
  actualizar boolean not null default false,
  recordatorio_dias integer check (recordatorio_dias is null or recordatorio_dias between 1 and 365),
  modificado_at timestamptz,
  modificado_por text
);
alter table public.panel_proveedor_ficha enable row level security;
revoke all on public.panel_proveedor_ficha from anon, authenticated;

-- Punto de partida: la ficha de la prueba paralela (condición "Con impuestos" = Con; "Sin impuestos" = Sin).
insert into public.panel_proveedor_ficha (id_proveedor, lista_on, lista_iva_con, lista_iva_pct, lista_piibb_con, lista_piibb_pct, lista_piva_con, lista_piva_pct,
  web_on, web_link, web_usuario, web_iva_con, web_iva_pct, web_piibb_con, web_piibb_pct, web_piva_con, web_piva_pct, modificado_at, modificado_por)
select pp.id_proveedor_real,
  pp.lista_condicion is not null, coalesce(pp.lista_condicion !~* 'sin\s+impuesto', false), pp.lista_iva_pct,
  coalesce(pp.lista_condicion !~* 'sin\s+impuesto', false), pp.lista_piibb_pct, coalesce(pp.lista_condicion !~* 'sin\s+impuesto', false), pp.lista_piva_pct,
  pp.web_condicion is not null or pp.acceso_web is not null, pp.acceso_web, pp.acceso_usuario,
  coalesce(pp.web_condicion !~* 'sin\s+impuesto', false), pp.web_iva_pct, coalesce(pp.web_condicion !~* 'sin\s+impuesto', false), pp.web_piibb_pct,
  coalesce(pp.web_condicion !~* 'sin\s+impuesto', false), pp.web_piva_pct, now(), 'prueba paralela'
from prueba.proveedores pp
join public.proveedores p on p.id_proveedor = pp.id_proveedor_real
where pp.lista_condicion is not null or pp.web_condicion is not null or pp.acceso_web is not null
on conflict (id_proveedor) do nothing;

create or replace function public.panel_proveedores_lista()
 returns jsonb language plpgsql stable security definer set search_path to ''
as $f$
begin
  if not public.panel_puede('proveedores') then raise exception 'sin acceso'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', p.id_proveedor, 'n', coalesce(nullif(trim(p.nombre_corto),''), p.razon_social), 'rs', p.razon_social, 'cuit', p.cuit,
      'tel', p.telefono, 'cont', p.contacto, 'mail', p.email, 'est', p.estado,
      'saldo', c.saldo_deuda, 'sf', c.fecha_actualizacion,
      'nc', (select count(*) from public.comprobantes_compra x where x.id_proveedor = p.id_proveedor),
      'f', to_jsonb(f) - 'id_proveedor'
    ) order by lower(coalesce(nullif(trim(p.nombre_corto),''), p.razon_social)))
    from public.proveedores p
    left join public.cuentas_proveedor c on c.id_proveedor = p.id_proveedor
    left join public.panel_proveedor_ficha f on f.id_proveedor = p.id_proveedor), '[]'::jsonb);
end $f$;

create or replace function public.panel_proveedor_datos_guardar(p_id integer, p_rs text, p_cuit text, p_tel text, p_cont text, p_mail text)
 returns jsonb language plpgsql security definer set search_path to ''
as $f$
declare v_user text := public.panel_quien(); antes jsonb;
begin
  if not public.panel_puede('proveedores') then raise exception 'sin acceso'; end if;
  if trim(coalesce(p_rs,'')) = '' then raise exception 'Falta la razón social'; end if;
  select jsonb_build_object('rs',razon_social,'cuit',cuit,'tel',telefono,'cont',contacto,'mail',email) into antes from public.proveedores where id_proveedor = p_id;
  if antes is null then raise exception 'Proveedor inexistente'; end if;
  update public.proveedores set razon_social = left(trim(p_rs),200), cuit = nullif(left(trim(coalesce(p_cuit,'')),15),''),
    telefono = nullif(left(trim(coalesce(p_tel,'')),30),''), contacto = nullif(left(trim(coalesce(p_cont,'')),120),''),
    email = nullif(left(trim(coalesce(p_mail,'')),150),''), fecha_modificacion = now(), usuario_modificacion = v_user
  where id_proveedor = p_id;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable, datos_anteriores)
  values ('PROVEEDORES','EDITAR','Proveedor '||p_id||': datos de la ficha (panel)', v_user, antes);
  return jsonb_build_object('id', p_id);
end $f$;

create or replace function public.panel_proveedor_ficha_guardar(p_id integer, p_f jsonb)
 returns jsonb language plpgsql security definer set search_path to ''
as $f$
declare v_user text := public.panel_quien(); antes jsonb; r public.panel_proveedor_ficha;
  num_ok boolean;
begin
  if not public.panel_puede('proveedores') then raise exception 'sin acceso'; end if;
  if not exists (select 1 from public.proveedores where id_proveedor = p_id) then raise exception 'Proveedor inexistente'; end if;
  if jsonb_typeof(p_f) <> 'object' then raise exception 'datos inválidos'; end if;
  select to_jsonb(f) into antes from public.panel_proveedor_ficha f where id_proveedor = p_id;
  insert into public.panel_proveedor_ficha (id_proveedor) values (p_id) on conflict do nothing;
  select * into r from public.panel_proveedor_ficha where id_proveedor = p_id;
  r := jsonb_populate_record(r, p_f - 'id_proveedor' - 'modificado_at' - 'modificado_por');
  if r.lista_link is not null then r.lista_link := nullif(left(trim(r.lista_link),1000),''); end if;
  if r.web_link is not null then r.web_link := nullif(left(trim(r.web_link),1000),''); end if;
  if r.web_usuario is not null then r.web_usuario := nullif(left(trim(r.web_usuario),120),''); end if;
  num_ok := coalesce(r.lista_iva_pct,0) between 0 and 100 and coalesce(r.lista_piibb_pct,0) between 0 and 100 and coalesce(r.lista_piva_pct,0) between 0 and 100
        and coalesce(r.web_iva_pct,0) between 0 and 100 and coalesce(r.web_piibb_pct,0) between 0 and 100 and coalesce(r.web_piva_pct,0) between 0 and 100;
  if not num_ok then raise exception 'Los porcentajes van de 0 a 100'; end if;
  update public.panel_proveedor_ficha set
    alta = r.alta, lista_on = r.lista_on, lista_fuente = r.lista_fuente, lista_link = r.lista_link,
    lista_iva_con = r.lista_iva_con, lista_iva_pct = r.lista_iva_pct, lista_piibb_con = r.lista_piibb_con, lista_piibb_pct = r.lista_piibb_pct,
    lista_piva_con = r.lista_piva_con, lista_piva_pct = r.lista_piva_pct,
    web_on = r.web_on, web_link = r.web_link, web_usuario = r.web_usuario,
    web_iva_con = r.web_iva_con, web_iva_pct = r.web_iva_pct, web_piibb_con = r.web_piibb_con, web_piibb_pct = r.web_piibb_pct,
    web_piva_con = r.web_piva_con, web_piva_pct = r.web_piva_pct,
    actualizar = r.actualizar, recordatorio_dias = r.recordatorio_dias, modificado_at = now(), modificado_por = v_user
  where id_proveedor = p_id;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable, datos_anteriores, datos_nuevos)
  select 'PROVEEDORES','EDITAR_FICHA','Proveedor '||p_id||': ficha de costos (panel)', v_user, antes, to_jsonb(f) from public.panel_proveedor_ficha f where id_proveedor = p_id;
  return (select to_jsonb(f) - 'id_proveedor' from public.panel_proveedor_ficha f where id_proveedor = p_id);
end $f$;

create or replace function public.panel_proveedor_comprobantes(p_id integer)
 returns jsonb language plpgsql stable security definer set search_path to ''
as $f$
begin
  if not public.panel_puede('proveedores') then raise exception 'sin acceso'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', c.id_comprobante, 't', c.tipo_comprobante, 'num', c.numero_comprobante,
      'f', c.fecha_comprobante, 'tot', c.total_comprobante, 'e', c.estado) order by c.fecha_comprobante desc nulls last, c.id_comprobante desc)
    from (select * from public.comprobantes_compra where id_proveedor = p_id order by fecha_comprobante desc nulls last, id_comprobante desc limit 200) c), '[]'::jsonb);
end $f$;

revoke all on function public.panel_proveedores_lista() from public, anon;
revoke all on function public.panel_proveedor_datos_guardar(integer,text,text,text,text,text) from public, anon;
revoke all on function public.panel_proveedor_ficha_guardar(integer,jsonb) from public, anon;
revoke all on function public.panel_proveedor_comprobantes(integer) from public, anon;
grant execute on function public.panel_proveedores_lista() to authenticated;
grant execute on function public.panel_proveedor_datos_guardar(integer,text,text,text,text,text) to authenticated;
grant execute on function public.panel_proveedor_ficha_guardar(integer,jsonb) to authenticated;
grant execute on function public.panel_proveedor_comprobantes(integer) to authenticated;
