do $do$
declare d text; d2 text;
begin
  d := pg_get_functiondef('public.panel_costo_comparacion(integer)'::regprocedure);
  if (length(d) - length(replace(d, $q$ ndx from r)$q$, ''))) <> length($q$ ndx from r)$q$) then raise exception 'ancla q0'; end if;
  if (length(d) - length(replace(d, $q$(impx and not dej_web) revx$q$, ''))) <> length($q$(impx and not dej_web) revx$q$) then raise exception 'ancla revx'; end if;
  if (length(d) - length(replace(d, $q$'ndx', ndx,$q$, ''))) <> length($q$'ndx', ndx,$q$) then raise exception 'ancla json'; end if;
  d2 := replace(d, $q$ ndx from r)$q$, $q$ ndx, coalesce((select case when ff.costo_fuente = 'lista' then (ff.lista_iva_pct is not null or ff.lista_piibb_pct is not null or ff.lista_piva_pct is not null) and (coalesce(r.ivap,0) <> coalesce(ff.lista_iva_pct,0) or coalesce(r.piibbp,0) <> coalesce(ff.lista_piibb_pct,0) or coalesce(r.pivap,0) <> coalesce(ff.lista_piva_pct,0)) when ff.costo_fuente = 'web' then (ff.web_iva_pct is not null or ff.web_piibb_pct is not null or ff.web_piva_pct is not null) and (coalesce(r.ivap,0) <> coalesce(ff.web_iva_pct,0) or coalesce(r.piibbp,0) <> coalesce(ff.web_piibb_pct,0) or coalesce(r.pivap,0) <> coalesce(ff.web_piva_pct,0)) else false end from public.panel_proveedor_ficha ff where ff.id_proveedor = p_id), false) and r.padre is null and r.fin is not null impi, (select case when ff.costo_fuente = 'lista' then jsonb_build_array(coalesce(ff.lista_iva_pct,0), coalesce(ff.lista_piibb_pct,0), coalesce(ff.lista_piva_pct,0)) when ff.costo_fuente = 'web' then jsonb_build_array(coalesce(ff.web_iva_pct,0), coalesce(ff.web_piibb_pct,0), coalesce(ff.web_piva_pct,0)) end from public.panel_proveedor_ficha ff where ff.id_proveedor = p_id) fic, (select max(k.at) from public.panel_costo_decision k where k.id_producto = r.id_producto and k.accion = 'aplicar') act_at from r)$q$);
  d2 := replace(d2, $q$(impx and not dej_web) revx$q$, $q$(impx and not dej_web) or (impi and not dej_ing) revx$q$);
  d2 := replace(d2, $q$'ndx', ndx,$q$, $q$'ndx', ndx, 'impi', impi, 'fic', fic, 'act_at', act_at,$q$);
  execute d2;
end $do$;