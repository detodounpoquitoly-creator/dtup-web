-- Alta en el panel (Ly 22/12): solo para mails que Ly ya cargó en panel_perfiles y que todavía no tienen cuenta.
create or replace function public.panel_alta_ok(p_email text) returns boolean language sql stable security definer set search_path to '' as $f$
  select exists (select 1 from public.panel_perfiles p where lower(p.email) = lower(trim(coalesce(p_email,''))))
     and not exists (select 1 from auth.users u where lower(u.email) = lower(trim(coalesce(p_email,''))));
$f$;
revoke all on function public.panel_alta_ok(text) from public;
grant execute on function public.panel_alta_ok(text) to anon, authenticated;
