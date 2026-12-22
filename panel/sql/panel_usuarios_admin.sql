-- Usuarios y permisos (Ly 22/12): búsqueda de cuenta para la función panel-usuarios (solo service_role) y 'cuenta' en la lista.
create or replace function public.panel_auth_buscar(p_email text) returns uuid language sql stable security definer set search_path to '' as $f$
  select u.id from auth.users u where lower(u.email) = lower(trim(coalesce(p_email,''))) limit 1;
$f$;
revoke all on function public.panel_auth_buscar(text) from public, anon, authenticated;
grant execute on function public.panel_auth_buscar(text) to service_role;
-- panel_usuarios_lista: se agregó 'cuenta' = exists(auth.users con ese mail).
