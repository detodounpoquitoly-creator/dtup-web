<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
# DTup PWA — guía para agentes

Next 16 (App Router) + React 19 + Supabase (`dtup-petshop`, id `dmnqrjuhqeranentmnsb`).
Carpeta de la rama `pwa-mobile` del mismo repo que dtup-web (mismo remote). `.vercel/` apunta al proyecto Vercel
`dtup-pwa`, pero **esta rama no se despliega sola**: el deploy es manual con Vercel (CLI `vercel`).
Esta guía es solo de `pwa-mobile`; `main` tiene su propio AGENTS.md: **no los mezcles**.
UI y textos en español (es-AR; montos con `Intl`).

## Comandos

- `npm run dev` · `npm run build` · `npm start` · `npm run lint`
- Typecheck: `npx tsc --noEmit` (no hay script). Pasa limpio.
- `npm run lint` pasa en verde (quedan ~30 warnings tolerados: variables sin usar, deps de hooks).
  Son **error** `no-explicit-any` y `react-hooks/set-state-in-effect`: tipá en vez de castear a `any`, y en los
  effects no llames a setState en sincronía (tras `await`, en callback, o envolvé la llamada en `(async () => { ... })()`).
  `supabase/functions/*` (Deno) está excluido del lint, igual que de tsc.
- Tests: `npm test` (5 pruebas `.mts` con Node puro, stubs en `tests/apoyo.mts`, sin base ni red; no cubren páginas).
  **Un solo test:** `node --no-warnings --import ./tests/resolver-next.mjs tests/prueba-semejanza.mts`.
- `npm test` puede terminar OK con AVISOs tolerados (p. ej. "no hay listas reales" en
  `tests/fixtures/listas/reales`). No son fallas.
- E2E: `npm run test:e2e` (Playwright sin config). **`e2e/smoke.spec.js` corre contra producción**
  (`https://detodounpoquito.vercel.app`, solo lectura). `e2e/tienda-clientes.spec.js` usa `BASE_URL` o
  `http://localhost:3100` por defecto: levantá `npx next dev -p 3100` o exportá `BASE_URL`.
  Un archivo: `npx playwright test e2e/tienda-clientes.spec.js`.

## Migraciones

- Hay **Supabase MCP** sobre el proyecto `dtup-petshop`: leés la base con `execute_sql`/`list_tables` y aplicás
  DDL con `apply_migration`. **Regla dura: todo DDL a producción va solo con confirmación explícita del usuario
  en el chat** (la base de dev es la de producción). Mirá antes, escribí después.
- Escribí igual el archivo `supabase/migrations/AAAAMMDD_nombre.sql` y commitealo: es el historial del repo y lo
  que parsean los tests. `list_migrations` muestra lo que la base tiene registrado (aplicadas por SQL editor no
  siempre coinciden 1:1 con los archivos).
- `migrations/` de la raíz (0001–0002, última de oct-2026) es legacy; la convención viva es `supabase/migrations`.
- El código debe tolerar que la columna todavía no exista (reintentar sin ella ante `42703`/`PGRST204`):
  el deploy suele ir antes que la migración.
- Después de cada migración, actualizá `supabase/schema/schema.sql` (referencia de solo lectura que validan los
  tests: `tests/apoyo.mts` avisa lo que falte) y `supabase/schema/database.types.ts`. Ambos se pueden regenerar
  completos desde la base real vía MCP (types con `generate_typescript_types`; el schema con DDL de `pg_catalog`).
- Los archivos cuyo header dice `Backfill 2026-11-29` son historial de migraciones aplicadas por fuera del repo
  (SQL editor / MCP) y recuperadas de `schema_migrations.statements`: **no volver a ejecutarlos**.
- Las tablas `respaldo_*`, `backup_*` y `*_nuevo` de la base son copias de trabajo que **no se borran todavía**
  (decisión del usuario): no las uses en código nuevo ni las limpies sin preguntar.

## Reglas de negocio (las que más se rompen)

- Costo del producto: `precios.costo_unitario`. `v_costos_comprobante` usa `importe_total / cantidad`.
  **No restar el descuento otra vez**: en varios proveedores el precio ya viene con descuento y el papel cobra bruto.
- `resolver_comprobante(...)` **ya imputa cuenta corriente** (`p_cta_cte`), pero **no** aplica stock ni costos:
  van aparte (`ingresar_mercaderia` por renglón con la marca `comprobante:<id>:item:<id>` y
  `aplicar_costos_comprobantes`). `ingresar_mercaderia` **no es idempotente**: la marca es lo único que
  evita duplicar. Cadena completa en `lib/scripts/procesar-comprobante.ts`.
- `cuentas_proveedor.saldo_deuda` es la deuda (positivo). `movimientos_cuenta_proveedor.saldo_resultante`
  mezcla signos históricos: **no lo uses para calcular saldos**.
- Stock: las compras quedan en `ingresos_sin_confirmar` hasta confirmar; las ventas sí restan.
  `configuracion.allow_overselling` (default true) permite vender en negativo.
- PostgREST corta en 1000 filas: paginá con `lib/supabase/todo.ts` (`traerTodo`).
- Vistas con `security_invoker` + RLS pueden pasar el statement timeout (~8 s) desde el navegador;
  si pasa, leé en el servidor.

## PWA (lo específico de esta rama)

- `public/sw.js` está escrito a mano (sin librería) y se registra en `app/layout.tsx` — **también en dev**.
  Si un cambio no aparece en el navegador, desregistrá el service worker antes de dudar del código.
- El SW cachéa solo `/_next/static`, iconos, logo y manifest (cache-first); las rutas privadas
  (`/api`, `/auth`, `/panel`, `/admin`, `/login`, `/ticket`, `/mascotas`, `/pedidos`) nunca se cachean y
  sin red caen en `public/offline.html`. Si cambiás `PRECACHE`, bumpiá `CACHE` ("dtup-pwa-v1").
- Push: `lib/push.ts` (web-push con `VAPID_SUBJECT`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`);
  la notificación la muestra el SW. El cron de `vercel.json` (13:00) pega `/api/reposicion/avisar` con `CRON_SECRET`.
- La sesión de Supabase la refresca `proxy.ts` de la raíz (Next 16: no hay `middleware.ts`).

## Edge Functions (Supabase, Deno)

- `supabase/functions/procesar-comprobante` y `buscar-imagenes`: código Deno **fuera de tsc** (excluidas en
  tsconfig) y con secrets propios de Supabase (`INGESTA_SECRET`, `OPENROUTER_API_KEY`; el OCR de
  `procesar-comprobante` va por OpenRouter, modelo `anthropic/claude-haiku-4-5`). Se despliegan con
  Supabase CLI (no instalada acá): cambiás el código y pedís deploy. Sin `x-ingesta-secret` responden 401.

## Estructura

- `app/panel/*`: panel de gestión (el arranque de la PWA es `/panel`). `app/admin/*`: pantallas admin viejas
  que **siguen activas** (el layout exige rol administrador) — no son solo redirects como en dtup-web.
- Tienda pública y clientes: `app/page.tsx` + `components/tienda*`, `app/mascotas`, `app/pedidos`,
  `app/ticket/[id]`, `app/login`, `app/auth`; catálogo por token (`/api/catalogo/[token]`), Mercado Pago (`/api/mp/*`).
- `app/api/*`: route handlers; validan con `usuarioActual()` (`lib/supabase/server.ts`). `app/api/admin/*` usa
  service role. Permisos: `lib/secciones.ts` + `perfiles.permisos`.
- No son código: `MisAgentes/` y los `.md`/`.txt` sueltos (`MEMORIA_TECNICA.md`, `AUDITORIA_*`, `SENOR DEV*`,
  `DESIGN_SYSTEM_README.md`). Si un .md contradice los scripts o el código, gana el código.
  (Los `*-backup.tsx`, `productos-cliente-ORIGINAL.tsx` y `prisma/stock-panel.prisma` ya se borraron: no los recrear.)

## Git y PRs

- La carpeta suele tener **cambios sin commitear del usuario** (hoy `app/api/mapeo/vincular/route.ts`). No los pises.
- No trabajes ahí: `git fetch` y creá un worktree desde `origin/pwa-mobile`
  (`git worktree add ../wt-x -b feat/x origin/pwa-mobile`); PR con preview. El merge **no** deploya solo.

## Entorno

- `.env.local` apunta a la base de **producción** (`dmnqrjuhqeranentmnsb`): cualquier escritura de
  `npm run dev` es real. Claves y tokens: no imprimir ni commitear.
- Base desde agentes: MCP de Supabase sobre `dtup-petshop` (`execute_sql`, `list_tables`, `apply_migration`,
  `generate_typescript_types`, `list_migrations`, `query_logs`, `get_advisors`).
- Además de Supabase: Mercado Pago (`MP_ACCESS_TOKEN`), Drive (`GOOGLE_SERVICE_ACCOUNT_JSON` o
  `GOOGLE_SERVICE_ACCOUNT`, `DRIVE_ROOT_FOLDER_ID`, OAuth `GOOGLE_OAUTH_*`), IA del asistente
  (`IA_PROVEEDOR`, `GROQ_API_KEY` — fallback `Grock_API_Key` —, `*_MODEL`), VAPID (push) y `CRON_SECRET`.
  `lib/supabase/key.ts` acepta `NEXT_PUBLIC_SUPABASE_ANON_KEY` **o** `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
