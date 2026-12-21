// Lector con Gemini. Lo llaman el Tablero (service role) y el panel dtup-panel (sesión del usuario con
// la casilla "Cargar comprobantes"). El prompt lo manda quien llama (una sola fuente).
// Autorización: el gateway exige un JWT del proyecto (verify_jwt). Acá se acepta el service role, o un
// usuario logueado al que panel_puede('comprobantes') le da permiso. La clave anon sola no alcanza.
const GEMINI_KEY = Deno.env.get("GEMINI_API_KEY") ?? "";
const SB_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SB_ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
// Si un modelo está saturado (503/429/500) se reintenta una vez y después se pasa al siguiente.
// v5 (21/12): cada modelo tiene su propia cuota gratis, así que se suman modelos de respaldo; si uno
// rechaza la configuración de "pensamiento" (400) se reintenta sin ella; cada llamada tiene tiempo límite
// y la función corta antes del límite del gateway (150 s) para devolver el motivo en vez de un 504.
const MODELOS = ["gemini-3.8-flash", "gemini-flash-latest", "gemini-2.5-flash", "gemini-flash-lite-latest", "gemini-2.5-flash-lite", "gemini-2.0-flash"];
const LIMITE_LLAMADA = 45_000, LIMITE_TOTAL = 125_000;

const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const detalle = (txt: string) => txt.replace(/\s+/g, " ").slice(0, 300);
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

function payloadDe(encabezado: string | null): { token: string; p: Record<string, unknown> | null } {
  const token = (encabezado ?? "").replace(/^Bearer\s+/i, "").trim();
  const partes = token.split(".");
  if (partes.length !== 3) return { token, p: null };
  try { return { token, p: JSON.parse(atob(partes[1].replace(/-/g, "+").replace(/_/g, "/"))) }; }
  catch { return { token, p: null }; }
}

// La firma del JWT ya la validó el gateway.
async function autorizado(encabezado: string | null): Promise<boolean> {
  const { token, p } = payloadDe(encabezado);
  if (!p) return false;
  if (p.role === "service_role") return true;
  if (p.role !== "authenticated" || !SB_URL || !SB_ANON) return false;
  const r = await fetch(`${SB_URL}/rest/v1/rpc/panel_puede`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SB_ANON, Authorization: `Bearer ${token}` },
    body: JSON.stringify({ s: "comprobantes" }),
  }).catch(() => null);
  if (!r || !r.ok) return false;
  return (await r.json().catch(() => false)) === true;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "POST" }, 405);
  if (!(await autorizado(req.headers.get("authorization")))) return json({ error: "no autorizado" }, 401);
  if (!GEMINI_KEY) return json({ error: "GEMINI_API_KEY no configurada en Supabase secrets" }, 500);

  const { base64, mime, system } = await req.json().catch(() => ({} as Record<string, unknown>));
  if (!base64 || !system) return json({ error: "faltan base64/system" }, 400);
  const tipo = typeof mime === "string" && mime ? mime : "application/pdf";

  let ultimo = "", saturado = false;
  const inicio = Date.now();
  const resta = () => LIMITE_TOTAL - (Date.now() - inicio);
  fuera: for (const modelo of MODELOS) {
    let pensar = /2\.5|3\.|latest/.test(modelo);
    for (let intento = 1; intento <= 2; intento++) {
      if (resta() < 8_000) { ultimo = ultimo || "Gemini tardó demasiado"; saturado = true; break fuera; }
      let r: Response;
      try {
        r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
          method: "POST",
          signal: AbortSignal.timeout(Math.min(LIMITE_LLAMADA, resta() - 3_000)),
          headers: { "Content-Type": "application/json", "x-goog-api-key": GEMINI_KEY },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: [{ role: "user", parts: [{ inline_data: { mime_type: tipo, data: base64 } }, { text: "Leé el documento y devolvé el JSON." }] }],
            generationConfig: {
              temperature: 0, maxOutputTokens: 16000, responseMimeType: "application/json",
              ...(pensar ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
            },
          }),
        });
      } catch (e) {
        ultimo = `Gemini ${modelo}: sin respuesta a tiempo`;
        console.error(ultimo, e instanceof Error ? e.message : String(e));
        saturado = true;
        break; // siguiente modelo
      }
      if (r.ok) {
        const d = await r.json();
        const partes = d.candidates?.[0]?.content?.parts ?? [];
        const texto = partes.map((x: { text?: string }) => x.text ?? "").join("");
        if (texto) return json({ texto, modelo });
        ultimo = `Gemini ${modelo}: sin texto`;
        break;
      }
      const txt = detalle(await r.text().catch(() => ""));
      ultimo = `Gemini ${modelo} ${r.status}${txt ? `: ${txt}` : ""}`;
      console.error(ultimo);
      if (r.status === 429) { saturado = true; break; } // cuota de este modelo agotada: siguiente
      if (r.status === 503 || r.status === 500) { saturado = true; if (intento === 1) { await espera(2000); continue; } break; }
      if (r.status === 400 && pensar && intento === 1) { pensar = false; continue; } // sin "pensamiento"
      if (r.status === 400 || r.status === 404) break; // modelo retirado o sin acceso: siguiente
      return json({ error: ultimo }, 502);
    }
  }
  return json({ error: ultimo || "Gemini no devolvió texto" }, saturado ? 503 : 502);
});
