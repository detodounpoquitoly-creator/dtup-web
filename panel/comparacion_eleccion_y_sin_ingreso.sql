do $do$
declare d text; d2 text;
begin
  d := pg_get_functiondef('public.panel_costo_comparacion(integer)'::regprocedure);
  if (length(d) - length(replace(d, $q$(mfi and not dej_ing) or (lid and not activa_g)$q$, ''))) <> length($q$(mfi and not dej_ing) or (lid and not activa_g)$q$) then raise exception 'ancla revx'; end if;
  if (length(d) - length(replace(d, $q$(impx and dej_web) dejx$q$, ''))) <> length($q$(impx and dej_web) dejx$q$) then raise exception 'ancla dejx'; end if;
  if (length(d) - length(replace(d, $q$(wivap <> iva_rec or wpip <> ppc or wpvp <> prt)) impx from r)$q$, ''))) <> length($q$(wivap <> iva_rec or wpip <> ppc or wpvp <> prt)) impx from r)$q$) then raise exception 'ancla q0'; end if;
  d2 := replace(d, $q$(mfi and not dej_ing) or (lid and not activa_g)$q$, $q$(mfi and not dej_ing and not activa_g) or (lid and not activa_g) or (nix and not activa_g and not dej_web)$q$);
  d2 := replace(d2, $q$(impx and dej_web) dejx$q$, $q$(impx and dej_web) or (nix and not activa_g and dej_web) dejx$q$);
  d2 := replace(d2, $q$(wivap <> iva_rec or wpip <> ppc or wpvp <> prt)) impx from r)$q$, $q$(wivap <> iva_rec or wpip <> ppc or wpvp <> prt)) impx, (padre is null and fin is null and wfin is not null and neto is not null and abs(neto - wfin) > 1) nix from r)$q$);
  execute d2;
end $do$;