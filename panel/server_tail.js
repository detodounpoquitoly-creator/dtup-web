function page(title, body, script = "") {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#111113"><link rel="manifest" href="/manifest.webmanifest"><title>${title}</title><style>${CSS}</style></head><body>${body}${script ? `<script>${script}</script>` : ""}</body></html>`;
}
function loginPage(error) {
  return page("Entrar · De Todo Un Poquito", `<div class="login"><h1>De Todo Un Poquito</h1><p class="sub">Entrá con tu usuario.</p>
${error ? `<div class="err">${error}</div>` : ""}
<form method="post" action="/entrar"><label>Email</label><input name="email" type="email" autocomplete="username" required>
<label>Contraseña</label><input name="password" type="password" autocomplete="current-password" required>
<button class="neg" type="submit" style="width:100%">Entrar</button></form>
<p class="sub" style="margin-top:16px;text-align:center"><a href="/crear-cuenta">Crear mi cuenta</a> (solo si Ly ya te habilitó)</p></div>`);
}
/* Alta en el panel (Ly 22/12): solo para mails que Ly cargó en el panel y todavía no tienen cuenta. La contraseña la escribe la persona. */
const escH = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function altaPage(error, ok, v) {
  v = v || {};
  if (ok) return page("Crear cuenta · De Todo Un Poquito", `<div class="login"><h1>De Todo Un Poquito</h1><div class="ok">${ok}</div><p style="margin-top:16px"><a href="/">Ir a entrar</a></p></div>`);
  return page("Crear cuenta · De Todo Un Poquito", `<div class="login"><h1>Crear mi cuenta</h1><p class="sub">Solo para quien Ly ya habilitó en el panel.</p>
${error ? `<div class="err">${error}</div>` : ""}
<form method="post" action="/crear-cuenta"><label>Nombre</label><input name="nombre" autocomplete="name" maxlength="80" value="${escH(v.nombre || "")}" required>
<label>Email</label><input name="email" type="email" autocomplete="username" value="${escH(v.email || "")}" required>
<label>Contraseña (6 o más)</label><input name="password" type="password" autocomplete="new-password" minlength="6" required>
<label>Repetí la contraseña</label><input name="password2" type="password" autocomplete="new-password" minlength="6" required>
<button class="neg" type="submit" style="width:100%">Crear mi cuenta</button></form>
<p class="sub" style="margin-top:16px;text-align:center"><a href="/">Ya tengo cuenta</a></p></div>`);
}
async function alta(req, env, url) {
  const f = await req.formData();
  const v = { nombre: String(f.get("nombre") || "").trim().slice(0, 80), email: String(f.get("email") || "").trim().toLowerCase() };
  const pw = String(f.get("password") || ""), pw2 = String(f.get("password2") || "");
  if (!v.nombre || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return html(altaPage("Completá nombre y un email válido.", "", v), 400);
  if (pw.length < 6) return html(altaPage("La contraseña tiene que tener 6 caracteres o más.", "", v), 400);
  if (pw !== pw2) return html(altaPage("Las dos contraseñas no son iguales.", "", v), 400);
  const okr = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/panel_alta_ok`, { method: "POST", headers: { apikey: env.SUPABASE_KEY, "content-type": "application/json" }, body: JSON.stringify({ p_email: v.email }) });
  if (!okr.ok) return html(altaPage("No se pudo revisar el mail. Probá de nuevo en un rato.", "", v), 502);
  if ((await okr.json()) !== true) return html(altaPage("Ese mail no está habilitado para el panel, o ya tiene cuenta. Si ya tiene cuenta, entrá con tu contraseña.", "", v), 403);
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/signup?redirect_to=${encodeURIComponent(url.origin + "/")}`, { method: "POST", headers: { apikey: env.SUPABASE_KEY, "content-type": "application/json" }, body: JSON.stringify({ email: v.email, password: pw, data: { nombre: v.nombre } }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return html(altaPage("No se pudo crear la cuenta: " + escH(j.msg || j.error_description || j.message || ("error " + r.status)), "", v), 400);
  if (j.access_token) return new Response(null, { status: 303, headers: [["location", "/"], ...sesionCookies(j).map(x => ["set-cookie", x])] });
  return html(altaPage("", "Listo. Te mandamos un mail a " + escH(v.email) + ". Tocá el link del mail para confirmar la cuenta y después entrá acá con tu mail y tu contraseña."));
}
function appPage() {
  return page("De Todo Un Poquito · Panel", `<div class="app"><aside class="nav" id="nav"><div class="marca">De Todo Un Poquito</div><div class="yo" id="quien"></div><form method="post" action="/salir" class="salirf"><button class="salir">Salir</button></form><div class="ntit">Menú</div><nav id="tabs"></nav></aside><div class="navfondo" onclick="navAbre(0)"></div>
<div class="cont"><div class="top"><button type="button" onclick="navAbre(1)">Menú</button><b>De Todo Un Poquito</b></div><main id="main"><p class="sub">Cargando…</p></main></div></div><div id="print"></div><div id="capa"></div>`, APP_JS);
}
function cookies(req) {
  const o = {};
  (req.headers.get("cookie") || "").split(";").forEach(c => { const i = c.indexOf("="); if (i > 0) o[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim()); });
  return o;
}
const ck = (n, v, max) => `${n}=${encodeURIComponent(v)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${max}`;
function sesionCookies(s) { return [ck("pn_at", s.access_token, 60 * 60 * 24 * 7), ck("pn_rt", s.refresh_token, 60 * 60 * 24 * 30)]; }
async function auth(env, grant, body) {
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=${grant}`, { method: "POST", headers: { apikey: env.SUPABASE_KEY, "content-type": "application/json" }, body: JSON.stringify(body) });
  return r.ok ? r.json() : null;
}
async function rpc(env, token, fn, args) {
  return fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: env.SUPABASE_KEY, Authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(args || {}) });
}
// Llama a la función con la sesión; si venció, la renueva una vez.
/* Usuarios y permisos (Ly 22/12): crear usuario y cambiar clave, solo Total; lo hace la función panel-usuarios de Supabase. */
async function usuAdmin(req, env) {
  const c = cookies(req); let set = [];
  if (!c.pn_at) return { status: 401 };
  let b; try { b = await req.json(); } catch { return { status: 400, body: { error: "pedido inválido" } }; }
  const call = t => fetch(`${env.SUPABASE_URL}/functions/v1/panel-usuarios`, { method: "POST", headers: { apikey: env.SUPABASE_KEY, Authorization: `Bearer ${t}`, "content-type": "application/json" }, body: JSON.stringify({ accion: b.accion, email: b.email, password: b.password, nombre: b.nombre, perfil: b.perfil }) });
  let r = await call(c.pn_at);
  if (r.status === 401 && c.pn_rt) {
    const s = await auth(env, "refresh_token", { refresh_token: c.pn_rt });
    if (!s) return { status: 401 };
    set = sesionCookies(s); r = await call(s.access_token);
  }
  let j = {}; try { j = await r.json(); } catch {}
  if (r.status === 401) return { status: 401, set };
  if (!r.ok) return { status: r.status === 403 ? 403 : 400, body: { error: String(j.error || "no se pudo guardar").slice(0, 200) }, set };
  return { status: 200, body: j, set };
}
async function conSesion(req, env, fn, args) {
  const c = cookies(req); let set = [];
  if (!c.pn_at) return { status: 401 };
  let r = await rpc(env, c.pn_at, fn, args);
  if (r.status === 401 && c.pn_rt) {
    const s = await auth(env, "refresh_token", { refresh_token: c.pn_rt });
    if (!s) return { status: 401 };
    set = sesionCookies(s); r = await rpc(env, s.access_token, fn, args);
  }
  const txt = await r.text();
  if (r.status === 401) return { status: 401, set };
  if (!r.ok) {
    let m = ""; try { m = String(JSON.parse(txt).message || ""); } catch {}
    if (/sin acceso/.test(m)) return { status: 403, body: { error: "Tu usuario no tiene permiso para esto" }, set };
    return { status: 400, body: { error: m && m.length < 160 && !/[<>]/.test(m) ? m : "no se pudo guardar" }, set };
  }
  return { status: 200, body: JSON.parse(txt), set };
}
function json(o, status, set = []) {
  const h = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  set.forEach(s => h.append("set-cookie", s));
  return new Response(JSON.stringify(o), { status, headers: h });
}
function html(s, status = 200, set = []) {
  const h = new Headers({ "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-frame-options": "DENY", "referrer-policy": "same-origin" });
  set.forEach(x => h.append("set-cookie", x));
  return new Response(s, { status, headers: h });
}
const mismoOrigen = (req, url) => { const sf = req.headers.get("sec-fetch-site"); if (sf) return sf === "same-origin"; return (req.headers.get("origin") || url.origin) === url.origin; };
const out = r => json(r.body || { error: "sin sesión" }, r.status, r.set || []);


// Cargar comprobantes: valida la sesión, mira la casilla "comprobantes" y corre las rutas del tablero (CARGA).
async function carga(req, env) {
  const c = cookies(req); if (!c.pn_at) return json({ error: "sin sesión" }, 401);
  let tk = c.pn_at, set = [];
  const quien = t => fetch(`${env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: env.SUPABASE_KEY, Authorization: `Bearer ${t}` } });
  let u = await quien(tk);
  if (u.status === 401 && c.pn_rt) {
    const s = await auth(env, "refresh_token", { refresh_token: c.pn_rt });
    if (!s) return json({ error: "sin sesión" }, 401);
    set = sesionCookies(s); tk = s.access_token; u = await quien(tk);
  }
  if (!u.ok) return json({ error: "sin sesión" }, 401, set);
  const user = await u.json();
  const pr = await rpc(env, tk, "panel_puede", { s: "comprobantes" });
  const puede = pr.ok && (await pr.json()) === true;
  let nombre = null;
  const pf = await fetch(`${env.SUPABASE_URL}/rest/v1/perfiles?select=nombre&id=eq.${encodeURIComponent(user.id)}`, { headers: { apikey: env.SUPABASE_KEY, Authorization: `Bearer ${tk}` } });
  if (pf.ok) { const a = await pf.json().catch(() => []); nombre = (a[0] && a[0].nombre) || null; }
  let r;
  try { r = await CARGA.cargaPanel(req, env, tk, { id: user.id, email: user.email || null }, puede, nombre); }
  catch (e) { console.log("carga error", e && e.stack || e); r = json({ error: "No se pudo completar: " + String((e && e.message) || e).slice(0, 150) }, 500); }
  if (!r) r = json({ error: "No encontrado" }, 404);
  if (set.length) { const h = new Headers(r.headers); set.forEach(x => h.append("set-cookie", x)); r = new Response(r.body, { status: r.status, headers: h }); }
  return r;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "POST" && !mismoOrigen(req, url)) return new Response("Origen no permitido", { status: 403 });
    // Cargar comprobantes propia del panel (Ly 21/12, opción 1): el mismo código del tablero, con la sesión del panel.
    if (url.pathname.startsWith("/api/carga/")) return carga(req, env);
    if (url.pathname === "/entrar" && req.method === "POST") {
      const f = await req.formData();
      const s = await auth(env, "password", { email: String(f.get("email") || ""), password: String(f.get("password") || "") });
      if (!s) return html(loginPage("Email o contraseña incorrectos."), 401);
      const t = await rpc(env, s.access_token, "panel_yo");
      if (!t.ok) return html(loginPage("Ese usuario todavía no tiene un perfil en el panel."), 403);
      return new Response(null, { status: 303, headers: [["location", "/"], ...sesionCookies(s).map(x => ["set-cookie", x])] });
    }
    if (url.pathname === "/crear-cuenta" && req.method === "GET") return html(altaPage(""));
    if (url.pathname === "/crear-cuenta" && req.method === "POST") return alta(req, env, url);
    if (url.pathname === "/salir" && req.method === "POST") {
      return new Response(null, { status: 303, headers: [["location", "/"], ["set-cookie", ck("pn_at", "", 0)], ["set-cookie", ck("pn_rt", "", 0)]] });
    }
    if (url.pathname === "/api/usuarios_admin" && req.method === "POST") return out(await usuAdmin(req, env));
    if (url.pathname === "/api/yo" && req.method === "GET") return out(await conSesion(req, env, "panel_yo", {}));
    if (url.pathname === "/api/vender" && req.method === "GET") return out(await conSesion(req, env, "panel_vender_datos", {}));
    if (url.pathname === "/api/ventas" && req.method === "GET") return out(await conSesion(req, env, "panel_ventas", { p_todas: url.searchParams.get("todas") === "1" }));
    if (url.pathname === "/api/venta" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (b.cliente != null && !Number.isInteger(b.cliente)) return json({ error: "datos inválidos" }, 400);
      if (!["publico", "reventa"].includes(b.tipo) || !Number.isInteger(b.medio) || !Array.isArray(b.items) || !b.items.length || b.items.length > 200 || !b.items.every(x => x && Number.isInteger(x.id) && typeof x.cant === "number" && x.cant > 0 && x.cant <= 9999)) return json({ error: "datos inválidos" }, 400);
      const args = { p_tipo: b.tipo, p_id_medio: b.medio, p_items: b.items.map(x => ({ id: x.id, cant: x.cant })) };
      if (Number.isInteger(b.cliente)) args.p_cliente = b.cliente;
      return out(await conSesion(req, env, "panel_crear_venta", args));
    }
    if (url.pathname === "/api/venta-estado" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id) || !["CONFIRMADA", "ENTREGADA", "ENVIADA", "ANULADA"].includes(b.estado)) return json({ error: "datos inválidos" }, 400);
      return out(await conSesion(req, env, "panel_estado_venta", { p_id: b.id, p_estado: b.estado }));
    }
    if (url.pathname === "/api/contar" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id) || typeof b.cant !== "number" || !(b.cant >= 0) || b.cant > 999999) return json({ error: "datos inválidos" }, 400);
      return out(await conSesion(req, env, "panel_contar_stock", { p_id: b.id, p_cant: b.cant }));
    }
    if (url.pathname === "/api/etiquetas" && req.method === "GET") return out(await conSesion(req, env, "panel_etiquetas_datos", {}));
    if (url.pathname === "/api/prov-color" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      const ok = ["", "amarillo", "celeste", "verde", "rosa", "naranja", "violeta", "gris"];
      if (!Number.isInteger(b.id) || typeof b.color !== "string" || !ok.includes(b.color)) return json({ error: "datos inválidos" }, 400);
      return out(await conSesion(req, env, "panel_proveedor_color_guardar", { p_id: b.id, p_color: b.color }));
    }
    if (url.pathname === "/api/editar" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id) || !["categoria", "seccion"].includes(b.campo) || typeof b.valor !== "string" || b.valor.length > 60) return json({ error: "datos inválidos" }, 400);
      return out(await conSesion(req, env, "panel_editar_producto", { p_id: b.id, p_campo: b.campo, p_valor: b.valor }));
    }
    if (url.pathname === "/api/img" && req.method === "POST") {
      // Imagen de producto desde Stock rápido: se sube al bucket productos/panel con la sesión del usuario y se guarda el link.
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id) || typeof b.datos !== "string" || !b.datos.startsWith("data:image/jpeg;base64,") || b.datos.length > 1600000) return json({ error: "La imagen no es válida o es muy grande" }, 400);
      const c = cookies(req); if (!c.pn_at) return json({ error: "sin sesión" }, 401);
      let bin; try { const s64 = atob(b.datos.slice(23)); bin = new Uint8Array(s64.length); for (let i = 0; i < s64.length; i++) bin[i] = s64.charCodeAt(i); } catch { return json({ error: "La imagen no es válida" }, 400); }
      const nombre = `panel/${b.id}-${Date.now()}.jpg`;
      const sube = t => fetch(`${env.SUPABASE_URL}/storage/v1/object/productos/${nombre}`, { method: "POST", headers: { apikey: env.SUPABASE_KEY, Authorization: `Bearer ${t}`, "content-type": "image/jpeg", "x-upsert": "false" }, body: bin });
      let tk = c.pn_at, set = [], r = await sube(tk);
      if (!r.ok && (r.status === 401 || r.status === 400 || r.status === 403) && c.pn_rt) {
        const s = await auth(env, "refresh_token", { refresh_token: c.pn_rt });
        if (s) { set = sesionCookies(s); tk = s.access_token; r = await sube(tk); }
      }
      if (!r.ok) return json({ error: r.status === 403 ? "Tu usuario no tiene permiso para cambiar imágenes" : "No se pudo subir la imagen" }, r.status === 403 ? 403 : 400, set);
      const pub = `${env.SUPABASE_URL}/storage/v1/object/public/productos/${nombre}`;
      const g = await rpc(env, tk, "panel_producto_imagen", { p_id: b.id, p_url: pub });
      const gt = await g.text();
      if (!g.ok) { let m = ""; try { m = String(JSON.parse(gt).message || ""); } catch {} return json({ error: /sin acceso/.test(m) ? "Tu usuario no tiene permiso para esto" : "No se pudo guardar la imagen" }, 400, set); }
      return json(JSON.parse(gt), 200, set);
    }
    if (url.pathname === "/api/adm" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      const tk = typeof b.tk === "string" && /^[0-9a-f]{48}$/.test(b.tk) ? b.tk : "";
      const num = v => typeof v === "number" && isFinite(v);
      const txt = (v, n) => typeof v === "string" && v.length <= n;
      const A = {
        caja_abrir: () => /^\d{4,8}$/.test(String(b.pin || "")) && ["panel_caja_abrir", { p_pin: String(b.pin) }],
        caja_datos: () => ["panel_caja_datos", { p_token: tk }],
        caja_anotar: () => tk && num(b.importe) && txt(b.nota || "", 200) && ["panel_caja_anotar", { p_token: tk, p_importe: b.importe, p_nota: b.nota || "" }],
        caja_fondo: () => tk && num(b.fondo) && ["panel_caja_fondo", { p_token: tk, p_fondo: b.fondo }],
        caja_pin: () => tk && /^\d{4,8}$/.test(String(b.nuevo || "")) && ["panel_caja_pin_nuevo", { p_token: tk, p_nuevo: String(b.nuevo) }],
        caja_cerrar: () => ["panel_caja_cerrar", { p_token: tk }],
        traspaso_tablero: () => ["panel_traspaso_tablero", {}],
        caja_mio: () => ["panel_caja_mio", {}],
        prod_imagen: () => Number.isInteger(b.id) && txt(b.url, 1000) && /^https:\/\/\S+$/.test(b.url) && ["panel_producto_imagen", { p_id: b.id, p_url: b.url }],
        prod_proveedor: () => Number.isInteger(b.id) && Number.isInteger(b.prov) && ["panel_producto_proveedor", { p_id: b.id, p_prov: b.prov }],
        prod_vencimiento: () => Number.isInteger(b.id) && (b.fecha === null || (typeof b.fecha === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.fecha))) && ["panel_producto_vencimiento", { p_id: b.id, p_fecha: b.fecha }],
        priv_lista: () => ["panel_privadas_lista", {}],
        priv_guardar: () => (b.id === null || Number.isInteger(b.id)) && txt(b.nombre || "", 200) && txt(b.contenido || "", 20000) && (b.color == null || ["", "amarillo", "celeste", "verde", "rosa", "naranja", "violeta", "gris"].includes(b.color))
          && ["panel_privada_guardar", { p_id: b.id, p_nombre: b.nombre || "", p_contenido: b.contenido || "", p_color: b.color == null ? null : b.color }],
        priv_borrar: () => Number.isInteger(b.id) && ["panel_privada_borrar", { p_id: b.id }],
        priv_hecha: () => Number.isInteger(b.id) && typeof b.hecha === "boolean" && ["panel_privada_hecha", { p_id: b.id, p_hecha: b.hecha }],
        todos_lista: () => ["panel_todos_productos", {}],
        margenes_lista: () => ["panel_margenes_lista", {}],
        correcciones_lista: () => ["panel_correcciones_lista", {}],
        prod_corregir: () => Number.isInteger(b.id) && (b.nota == null || txt(b.nota, 500)) && Array.isArray(b.motivos) && b.motivos.length <= 20 && b.motivos.every(x => typeof x === "string" && x.length <= 200) && ["panel_producto_corregir", { p_id: b.id, p_nota: b.nota || "", p_motivos: b.motivos }],
        margen_guardar: () => Number.isInteger(b.id) && num(b.margen) && b.margen >= 0 && b.margen <= 1000 && ["panel_margen_guardar", { p_id: b.id, p_margen: b.margen }],
        todos_ficha: () => Number.isInteger(b.id) && ["panel_todos_producto", { p_id: b.id }],
        prod_alt_agregar: () => Number.isInteger(b.id) && (b.prov === null || Number.isInteger(b.prov)) && txt(b.link || "", 500) && txt(b.nota || "", 200) && ["panel_producto_alt_agregar", { p_prod: b.id, p_prov: b.prov, p_link: b.link || "", p_nota: b.nota || "" }],
        prod_alt_quitar: () => Number.isInteger(b.id) && ["panel_producto_alt_quitar", { p_id: b.id }],
        prod_duplicado: () => Number.isInteger(b.id) && typeof b.marcar === "boolean" && ["panel_producto_duplicado", { p_id: b.id, p_marcar: b.marcar }],
        caja_pedir: () => /^\d{4,8}$/.test(String(b.pin || "")) && ["panel_caja_pedir", { p_pin: String(b.pin) }],
        usuarios_lista: () => ["panel_usuarios_lista", {}],
        usuario_seccion: () => txt(b.email, 200) && txt(b.seccion, 20) && typeof b.si === "boolean" && ["panel_usuario_seccion", { p_email: b.email, p_seccion: b.seccion, p_si: b.si }],
        caja_resolver: () => txt(b.email, 200) && ["alta", "recupero"].includes(b.que) && typeof b.si === "boolean" && ["panel_caja_resolver", { p_email: b.email, p_que: b.que, p_si: b.si }],
        dep_buscar: () => txt(b.q, 60) && ["panel_deposito_buscar", { p_q: b.q }],
        dep_fraccionar: () => Number.isInteger(b.id) && ["panel_deposito_fraccionar", { p_id: b.id }],
        cat_lista: () => ["panel_catalogo_lista", {}],
        cat_crear: () => ["publico", "reventa"].includes(b.lista) && txt(b.etiqueta || "", 80) && txt(b.titulo || "", 120) && txt(b.texto || "", 400) && ["panel_catalogo_crear", { p_lista: b.lista, p_etiqueta: b.etiqueta || "", p_titulo: b.titulo || "", p_texto: b.texto || "" }],
        asis: () => ["panel_asistente_datos", {}],
        cli_lista: () => txt(b.q || "", 60) && ["panel_clientes", { p_q: b.q || "" }],
        cli_guardar: () => (b.id == null || Number.isInteger(b.id)) && txt(b.nombre, 120) && txt(b.tel || "", 40) && txt(b.dir || "", 200) && ["publico", "reventa"].includes(b.lista) && ["panel_cliente_guardar", { p_id: b.id == null ? null : b.id, p_nombre: b.nombre, p_tel: b.tel || "", p_dir: b.dir || "", p_lista: b.lista }],
        prov_lista: () => ["panel_proveedores_lista", {}],
        prod_crear: () => txt(b.nombre, 200) && ["ARTÍCULOS", "ALIMENTOS", "QUÍMICOS"].includes(b.categoria) && txt(b.ean || "", 30) && (b.prov === null || Number.isInteger(b.prov))
          && ["panel_crear_producto", { p_nombre: b.nombre, p_categoria: b.categoria, p_ean: b.ean || "", p_prov: b.prov }],
        prov_productos: () => Number.isInteger(b.id) && ["panel_proveedor_productos", { p_id: b.id }],
        prov_pct: () => Number.isInteger(b.prov) && Number.isInteger(b.id) && ["descuento_pct", "descuento2_pct", "pronto_pago_pct", "iva_pct", "percepcion_pct", "retencion_pct"].includes(b.campo)
          && (b.valor === null || (num(b.valor) && b.valor >= 0 && b.valor <= 100)) && ["panel_proveedor_producto_pct", { p_prov: b.prov, p_prod: b.id, p_campo: b.campo, p_valor: b.valor }],
        prov_quitar: () => Number.isInteger(b.prov) && Number.isInteger(b.id) && ["panel_proveedor_producto_quitar", { p_prov: b.prov, p_prod: b.id }],
        prov_agregar: () => Number.isInteger(b.prov) && Number.isInteger(b.id) && ["panel_proveedor_producto_agregar", { p_prov: b.prov, p_prod: b.id }],
        prov_buscar: () => txt(b.q || "", 80) && ["panel_proveedor_buscar_productos", { p_q: b.q || "" }],
        prov_comprobantes: () => Number.isInteger(b.id) && ["panel_proveedor_comprobantes", { p_id: b.id }],
        prov_costo_comp: () => Number.isInteger(b.id) && ["panel_costo_comparacion", { p_id: b.id }],
        prov_costo_ing: () => Number.isInteger(b.prod) && Number.isInteger(b.item) && ["aplicar", "dejar"].includes(b.accion) && ["panel_costo_ingreso_decidir", { p_prod: b.prod, p_item: b.item, p_accion: b.accion }],
        prov_costo_web: () => Number.isInteger(b.prod) && ["aplicar", "dejar"].includes(b.accion) && ["panel_costo_web_decidir", { p_prod: b.prod, p_accion: b.accion }],
        prov_costo_estado: () => Number.isInteger(b.id) && ["panel_costo_estado", { p_id: b.id }],
        prov_costo_pedir: () => Number.isInteger(b.id) && ["panel_costo_pedir", { p_id: b.id }],
        prov_costo_resolver: () => Number.isInteger(b.id) && (b.dif === null || Number.isInteger(b.dif)) && ["confirmar", "dejar"].includes(b.accion) && ["panel_costo_resolver", { p_id: b.id, p_dif: b.dif, p_accion: b.accion }],
        prov_datos: () => Number.isInteger(b.id) && txt(b.rs, 200) && txt(b.cuit || "", 15) && txt(b.tel || "", 30) && txt(b.cont || "", 120) && txt(b.mail || "", 150)
          && ["panel_proveedor_datos_guardar", { p_id: b.id, p_rs: b.rs, p_cuit: b.cuit || "", p_tel: b.tel || "", p_cont: b.cont || "", p_mail: b.mail || "" }],
        prov_ficha: () => Number.isInteger(b.id) && b.f && typeof b.f === "object" && !Array.isArray(b.f) && JSON.stringify(b.f).length <= 5000
          && Object.entries(b.f).every(([k, v]) => /^(alta|lista_on|lista_fuente|lista_link|web_on|web_link|web_usuario|actualizar|recordatorio_dias|costo_fuente|ingreso_iva_con|(lista|web)_(iva|piibb|piva)_(con|pct))$/.test(k)
            && (v === null || ["string", "boolean", "number"].includes(typeof v)))
          && ["panel_proveedor_ficha_guardar", { p_id: b.id, p_f: b.f }],
        cli_compras: () => Number.isInteger(b.id) && ["panel_cliente_compras", { p_id: b.id }],
        cli_contacto: () => Number.isInteger(b.id) && typeof b.borrar === "boolean" && ["panel_cliente_contacto", { p_id: b.id, p_borrar: b.borrar }],
        cli_pendientes: () => ["panel_cliente_pendientes", {}],
        cli_activar: () => Number.isInteger(b.id) && typeof b.activo === "boolean" && ["panel_cliente_activar", { p_id: b.id, p_activo: b.activo }],
        cli_pend_poner: () => Number.isInteger(b.id) && ["whatsapp", "redes", "promo", "mascota", "promo_rev", "novedades", "pedido"].includes(b.tipo) && ["panel_cliente_pendiente_poner", { p_id: b.id, p_tipo: b.tipo }],
        cli_pend_resp: () => Number.isInteger(b.id) && typeof b.si === "boolean" && ["panel_cliente_pendiente_responder", { p_id: b.id, p_si: b.si }],
        notas_lista: () => ["panel_notas_lista", {}],
        notas_personas: () => ["panel_notas_personas", {}],
        nota_guardar: () => (b.id == null || Number.isInteger(b.id)) && txt(b.nombre || "", 200) && txt(b.contenido || "", 20000)
          && (b.fecha == null || /^\d{4}-\d{2}-\d{2}$/.test(String(b.fecha))) && (b.hora == null || /^\d{2}:\d{2}$/.test(String(b.hora)))
          && ["nunca", "diario", "semanal", "mensual"].includes(b.rep) && typeof b.wa === "boolean" && typeof b.tel === "boolean"
          && Array.isArray(b.personas) && b.personas.length <= 30 && b.personas.every(x => x && ["usuario", "contacto"].includes(x.tipo) && txt(String(x.id || ""), 120))
          && ["panel_nota_guardar", { p_id: b.id == null ? null : b.id, p_nombre: b.nombre || "", p_contenido: b.contenido || "", p_fecha: b.fecha || null, p_hora: b.hora || null, p_rep: b.rep, p_wa: b.wa, p_tel: b.tel, p_personas: b.personas.map(x => ({ tipo: x.tipo, id: String(x.id) })) }],
        nota_borrar: () => Number.isInteger(b.id) && ["panel_nota_borrar", { p_id: b.id }],
        nota_imgs: () => Number.isInteger(b.id) && ["panel_nota_imagenes_de", { p_nota: b.id }],
        nota_img_agregar: () => Number.isInteger(b.nota) && txt(b.datos, 800000) && b.datos.startsWith("data:image/jpeg;base64,") && ["panel_nota_imagen_agregar", { p_nota: b.nota, p_datos: b.datos }],
        nota_img_borrar: () => Number.isInteger(b.id) && ["panel_nota_imagen_borrar", { p_id: b.id }],
        contacto_guardar: () => (b.id == null || Number.isInteger(b.id)) && txt(b.nombre, 120) && txt(b.wa, 40) && ["panel_contacto_guardar", { p_id: b.id == null ? null : b.id, p_nombre: b.nombre, p_wa: b.wa }],
        contacto_borrar: () => Number.isInteger(b.id) && ["panel_contacto_borrar", { p_id: b.id }],
        mis_avisos: () => ["panel_notas_mis_avisos", {}],
        aviso_resp: () => Number.isInteger(b.id) && ["posponer", "hecho"].includes(b.accion) && ["panel_nota_aviso_responder", { p_id: b.id, p_accion: b.accion }],
        push_guardar: () => txt(b.endpoint, 1000) && txt(b.p256dh, 200) && txt(b.auth, 100) && ["panel_push_guardar", { p_endpoint: b.endpoint, p_p256dh: b.p256dh, p_auth: b.auth }],
        push_estado: () => ["panel_push_estado", {}],
        nota_color: () => Number.isInteger(b.id) && ["", "amarillo", "celeste", "verde", "rosa", "naranja", "violeta", "gris"].includes(b.color) && ["panel_nota_color", { p_id: b.id, p_color: b.color }],
        nota_hecha: () => Number.isInteger(b.id) && typeof b.hecha === "boolean" && ["panel_nota_hecha", { p_id: b.id, p_hecha: b.hecha }],
        nota_fijar: () => Number.isInteger(b.id) && typeof b.fijada === "boolean" && ["panel_nota_fijar", { p_id: b.id, p_fijada: b.fijada }],
        nota_lista: () => Number.isInteger(b.id) && Array.isArray(b.lista) && b.lista.length <= 100 && b.lista.every(x => x && typeof x.t === "string" && x.t.trim() && x.t.length <= 300 && typeof x.ok === "boolean") && ["panel_nota_lista", { p_id: b.id, p_lista: b.lista.map(x => ({ t: x.t, ok: x.ok })) }],
        nota_color_sig: () => ["panel_notas_color_sig", {}],
        mi_wa: () => txt(b.wa || "", 40) && ["panel_mi_whatsapp", { p_wa: b.wa || "" }],
        escaner: () => /^[A-Za-z0-9._-]{1,50}$/.test(String(b.c || "")) && ["panel_escaner", { p_c: String(b.c) }]
      };
      const f = typeof b.fn === "string" && Object.prototype.hasOwnProperty.call(A, b.fn) ? A[b.fn]() : null;
      if (!f) return json({ error: "datos inválidos" }, 400);
      return out(await conSesion(req, env, f[0], f[1]));
    }
    if (url.pathname === "/api/catalogo-html" && req.method === "GET") {
      const id = url.searchParams.get("id") || "";
      if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("datos inválidos", { status: 400 });
      const ok = await conSesion(req, env, "panel_catalogo_lista", {});
      if (ok.status !== 200 || !Array.isArray(ok.body) || !ok.body.some(c => c.id === id)) return new Response("No autorizado", { status: 403 });
      const r = await fetch("https://detodounpoquito.vercel.app/catalogo/" + id);
      if (!r.ok) return new Response("No se pudo armar el catálogo", { status: 502 });
      const n = (url.searchParams.get("n") || "catalogo").replace(/[^\w-]+/g, "_").slice(0, 80) + ".html";
      return new Response(await r.text(), { headers: { "content-type": "text/html; charset=utf-8", "content-disposition": 'attachment; filename="' + n + '"', "cache-control": "no-store" } });
    }
    if (url.pathname === "/logo.png" && req.method === "GET") {
      const r = await fetch("https://detodounpoquito.vercel.app/logo-sin-fondo.png", { cf: { cacheTtl: 86400, cacheEverything: true } });
      if (!r.ok || !/^image\//.test(r.headers.get("content-type") || "")) return new Response("No encontrado", { status: 404 });
      return new Response(r.body, { headers: { "content-type": r.headers.get("content-type"), "cache-control": "public, max-age=86400" } });
    }
    if (url.pathname === "/" && req.method === "GET") return cookies(req).pn_at ? html(appPage()) : html(loginPage(""));
    if (url.pathname === "/notas" && req.method === "GET") return cookies(req).pn_at ? html(appPage()) : html(loginPage(""));
    // Foto de perfil de Sole (imagen que eligió Ly, 22/12). Solo con sesión del panel.
    if (url.pathname === "/avatar/sole.jpg" && req.method === "GET") {
      if (!cookies(req).pn_at) return new Response("", { status: 401 });
      return new Response(Uint8Array.from(atob(AVATAR_SOLE), c => c.charCodeAt(0)), { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=86400" } });
    }
    if (url.pathname === "/sw.js" && req.method === "GET") return new Response(SW_JS, { headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "no-cache", "service-worker-allowed": "/" } });
    if (url.pathname === "/manifest.webmanifest" && req.method === "GET") return new Response(JSON.stringify({ name: "De Todo Un Poquito · Panel", short_name: "DTUP Panel", start_url: "/", scope: "/", display: "standalone", background_color: "#ffffff", theme_color: "#111113", icons: [{ src: "/logo.png", sizes: "512x512", type: "image/png", purpose: "any" }] }), { headers: { "content-type": "application/manifest+json", "cache-control": "public, max-age=3600" } });
    return new Response("No encontrado", { status: 404 });
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(revisarNotas(env)); }
};

/* ===== Notas: revisor cada 1 minuto (Ly 21/12). WhatsApp queda pendiente de conexión: no se envía. ===== */
const AVATAR_SOLE = "__AVATAR_SOLE__";
const SW_JS = `self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){}
 const t=d.t||"Recordatorio",o={body:d.b||"Tenés un recordatorio en el panel",tag:"aviso-"+(d.a||Date.now()),renotify:true,requireInteraction:true,vibrate:[400,200,400,200,800],icon:"/logo.png",badge:"/logo.png",data:{u:d.u||"/notas"},actions:[{action:"abrir",title:"Abrir nota"}]};
 e.waitUntil(self.registration.showNotification(t,o))});
self.addEventListener("notificationclick",e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.u)||"/notas";
 e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{for(const c of l){if("focus" in c){c.navigate(u);return c.focus()}}return self.clients.openWindow(u)}))});`;
const b64u = a => btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const desB64u = s => { s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
const unir = (...l) => { const n = l.reduce((a, x) => a + x.length, 0), o = new Uint8Array(n); let i = 0; for (const x of l) { o.set(x, i); i += x.length; } return o; };
const tx = s => new TextEncoder().encode(s);
async function hmac(k, d) { const key = await crypto.subtle.importKey("raw", k, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return new Uint8Array(await crypto.subtle.sign("HMAC", key, d)); }
// Cifrado RFC 8291 (aes128gcm) del mensaje push.
async function cifrarPush(sub, texto) {
  const uaPub = desB64u(sub.p256dh), secreto = desB64u(sub.auth);
  const eph = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", eph.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const comp = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, eph.privateKey, 256));
  const prkKey = await hmac(secreto, comp);
  const ikm = await hmac(prkKey, unir(tx("WebPush: info\0"), uaPub, asPub, new Uint8Array([1])));
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(sal, ikm);
  const cek = (await hmac(prk, unir(tx("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, unir(tx("Content-Encoding: nonce\0"), new Uint8Array([1])))).slice(0, 12);
  const k = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const cif = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, k, unir(tx(texto), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);
  return unir(sal, rs, new Uint8Array([asPub.length]), asPub, cif);
}
async function jwtVapid(env, aud) {
  const jwk = JSON.parse(env.VAPID_PRIVADA);
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const h = b64u(tx(JSON.stringify({ typ: "JWT", alg: "ES256" }))), p = b64u(tx(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "https://dtup-panel.detodounpoquito-ly.workers.dev" })));
  const firma = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, tx(h + "." + p));
  return h + "." + p + "." + b64u(firma);
}
async function mandarPush(env, sub, datos) {
  const u = new URL(sub.endpoint);
  const cuerpo = await cifrarPush(sub, JSON.stringify(datos));
  return fetch(sub.endpoint, { method: "POST", headers: { Authorization: "vapid t=" + (await jwtVapid(env, u.origin)) + ", k=" + env.VAPID_PUBLICA, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "3600", Urgency: "high" }, body: cuerpo });
}
async function rpcAnon(env, fn, args) {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: env.SUPABASE_KEY, "content-type": "application/json" }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(fn + " " + r.status + " " + (await r.text()).slice(0, 200));
  return r.json();
}
async function revisarNotas(env) {
  if (!env.NOTAS_CLAVE) return;
  const lista = await rpcAnon(env, "panel_notas_disparar", { p_clave: env.NOTAS_CLAVE });
  for (const a of Array.isArray(lista) ? lista : []) {
    let ok = 0; const borrar = [];
    const datos = { t: "Recordatorio: " + a.nombre, b: String(a.contenido || "").slice(0, 160), u: "/notas?id=" + a.nota, a: a.aviso };
    if (env.VAPID_PRIVADA && env.VAPID_PUBLICA) {
      for (const s of a.push || []) {
        try { const r = await mandarPush(env, s, datos); if (r.ok) ok++; else if (r.status === 404 || r.status === 410) borrar.push(s.endpoint); } catch (e) { console.log("push", String(e)); }
      }
    }
    // WhatsApp: pendiente de conectar la API oficial de WhatsApp Business. No se envía nada.
    try { await rpcAnon(env, "panel_notas_resultado", { p_clave: env.NOTAS_CLAVE, p_aviso: a.aviso, p_enviados: ok, p_borrar: borrar }); } catch (e) { console.log("resultado", String(e)); }
  }
}
