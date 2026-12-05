-- Solo quien tenga el permiso 'comprobantes.aprobar' puede dejar un comprobante en APROBADO (pedido de Ly, 05/12).
-- Lo controla la base, no la pantalla: vale para aprobar_comprobante, para un update directo y para un insert.
--   - Usuario con sesión: necesita rol administrador + permiso 'comprobantes.aprobar' en perfiles.permisos.
--   - service_role (scripts, Edge Functions, auto-drive): NO puede aprobar. Carga y deja BORRADOR/CARGADO.
--   - postgres desde el SQL Editor: sí puede (salida manual de emergencia).
-- No toca comprobantes ya aprobados ni los efectos aplicados. Reversible: drop trigger + drop function.

create or replace function public.puede_aprobar_comprobantes()
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $$
  select coalesce((
    select p.rol = 'administrador' and 'comprobantes.aprobar' = any(coalesce(p.permisos, '{}'))
      from perfiles p where p.id = auth.uid()
  ), false)
$$;

create or replace function public.trg_solo_aprobador()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if new.estado = 'APROBADO'
     and (tg_op = 'INSERT' or old.estado is distinct from 'APROBADO')
     and session_user not in ('postgres', 'supabase_admin')
     and not public.puede_aprobar_comprobantes() then
    raise exception 'Solo Ly puede aprobar comprobantes: queda pendiente de su aprobación';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_solo_aprobador on public.comprobantes_compra;
create trigger trg_solo_aprobador
  before insert or update of estado on public.comprobantes_compra
  for each row execute function public.trg_solo_aprobador();

-- Dar el permiso a Ly (único perfil administrador con ese nombre). Falla si hay 0 o más de 1.
do $$
declare n int;
begin
  select count(*) into n from perfiles where nombre = 'Ly' and rol = 'administrador';
  if n <> 1 then raise exception 'Se esperaba 1 perfil administrador "Ly", hay %', n; end if;
  update perfiles
     set permisos = array_append(coalesce(permisos, '{}'), 'comprobantes.aprobar')
   where nombre = 'Ly' and rol = 'administrador'
     and not ('comprobantes.aprobar' = any(coalesce(permisos, '{}')));
end $$;

-- Verificación: debe devolver solo a Ly.
-- select nombre from perfiles where 'comprobantes.aprobar' = any(permisos);
