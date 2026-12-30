do $do$
declare d text; d2 text;
begin
  d := pg_get_functiondef('public.panel_costo_comparacion(integer)'::regprocedure);
  if (length(d) - length(replace(d, $q$(nix and not activa_g and not dej_web)$q$, ''))) <> length($q$(nix and not activa_g and not dej_web)$q$) then raise exception 'ancla revx'; end if;
  if (length(d) - length(replace(d, $q$ nix from r)$q$, ''))) <> length($q$ nix from r)$q$) then raise exception 'ancla q0'; end if;
  d2 := replace(d, $q$(nix and not activa_g and not dej_web)$q$, $q$(nix and not activa_g and not dej_web) or (ndx and not activa_g and not dejado and not dej_ing and not dej_web)$q$);
  d2 := replace(d2, $q$ nix from r)$q$, $q$ nix, (padre is null and neto is not null and case when fin is not null and wfin is not null then (case when f >= wf then (abs(neto - round(round(round(c01 * (1 - pd1/100 - pd2/100), 2) * (1 - pd3/100), 2) * (1 + iva_rec/100 + pperc/100), 2)) > 1 or abs(fin - round(round(round(c01 * (1 - pd1/100 - pd2/100), 2) * (1 - pd3/100), 2) * (1 + iva_rec/100 + pperc/100), 2)) > 1) else abs(neto - wfin) > 1 end) when fin is not null then (abs(neto - round(round(round(c01 * (1 - pd1/100 - pd2/100), 2) * (1 - pd3/100), 2) * (1 + iva_rec/100 + pperc/100), 2)) > 1 or abs(fin - round(round(round(c01 * (1 - pd1/100 - pd2/100), 2) * (1 - pd3/100), 2) * (1 + iva_rec/100 + pperc/100), 2)) > 1) when wfin is not null then abs(neto - wfin) > 1 else false end) ndx from r)$q$);
  if (length(d2) - length(replace(d2, $q$'imp', impx,$q$, ''))) <> length($q$'imp', impx,$q$) then raise exception 'ancla json'; end if;
  d2 := replace(d2, $q$'imp', impx,$q$, $q$'imp', impx, 'ndx', ndx,$q$);
  execute d2;
end $do$;