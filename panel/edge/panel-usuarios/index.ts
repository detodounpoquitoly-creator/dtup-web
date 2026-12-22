// Usuarios y permisos del panel (Ly 22/12): solo el perfil Total (absoluta) crea usuarios y les cambia la clave.
// No manda mails: la cuenta queda confirmada y la contraseña la escribe Ly en el panel.
import { createClient } from "npm:@supabase/supabase-js@2";
const PERFILES = ["administrador", "vendedor_a", "vendedor_b", "familia"];
const j = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
Deno.serve(async (req) => {
  if (req.method !== "POST") return j({ error: "Método no permitido" }, 405);
  const adm = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: yo } = await adm.auth.getUser(tok);
  const miMail = (yo?.user?.email || "").toLowerCase();
  if (!miMail) return j({ error: "Sesión vencida" }, 401);
  const { data: mp } = await adm.from("panel_perfiles").select("perfil").eq("email", miMail).maybeSingle();
  if (!mp || mp.perfil !== "absoluta") return j({ error: "Solo Total puede hacer esto" }, 403);
  let b: any = {};
  try { b = await req.json(); } catch { return j({ error: "Pedido inválido" }, 400); }
  const email = String(b.email || "").trim().toLowerCase();
  const pw = String(b.password || "");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return j({ error: "Email inválido" }, 400);
  if (pw.length < 6 || pw.length > 72) return j({ error: "La contraseña tiene que tener entre 6 y 72 caracteres" }, 400);
  if (email === miMail) return j({ error: "Tu propia clave no se cambia desde acá" }, 400);
  const { data: id } = await adm.rpc("panel_auth_buscar", { p_email: email });
  const audit = (accion: string) => adm.from("auditoria").insert({ modulo: "USUARIOS", accion, descripcion: accion + " " + email, usuario_responsable: miMail, datos_nuevos: { email }, fecha_registro: new Date().toISOString() }).then(() => {}, () => {});
  if (b.accion === "crear") {
    const nombre = String(b.nombre || "").trim().slice(0, 80);
    const perfil = String(b.perfil || "");
    if (!nombre) return j({ error: "Falta el nombre" }, 400);
    const { data: pp } = await adm.from("panel_perfiles").select("perfil").eq("email", email).maybeSingle();
    if (pp && pp.perfil === "absoluta") return j({ error: "Ese usuario es Total" }, 400);
    if (!pp && !PERFILES.includes(perfil)) return j({ error: "Elegí el perfil" }, 400);
    if (id) return j({ error: "Ese mail ya tiene cuenta. Usá Cambiar clave." }, 409);
    const { error: e1 } = await adm.auth.admin.createUser({ email, password: pw, email_confirm: true, user_metadata: { nombre } });
    if (e1) return j({ error: "No se pudo crear: " + e1.message }, 400);
    if (!pp) { const { error: e2 } = await adm.from("panel_perfiles").insert({ email, perfil }); if (e2) return j({ error: "Se creó la cuenta pero no el perfil: " + e2.message }, 500); }
    await audit("CREAR_USUARIO");
    return j({ ok: true, perfil: pp ? pp.perfil : perfil });
  }
  if (b.accion === "clave") {
    if (!id) return j({ error: "Ese mail todavía no tiene cuenta. Usá Crear usuario." }, 404);
    const { data: pp } = await adm.from("panel_perfiles").select("perfil").eq("email", email).maybeSingle();
    if (!pp) return j({ error: "Ese mail no es usuario del panel" }, 403);
    if (pp.perfil === "absoluta") return j({ error: "Ese usuario es Total" }, 400);
    const { error: e3 } = await adm.auth.admin.updateUserById(id as string, { password: pw, email_confirm: true });
    if (e3) return j({ error: "No se pudo cambiar: " + e3.message }, 400);
    await audit("CAMBIAR_CLAVE");
    return j({ ok: true });
  }
  return j({ error: "Acción desconocida" }, 400);
});
