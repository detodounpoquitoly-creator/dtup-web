import { als } from "./ctx";
import { clienteSb } from "./sb";
import { datosCarga, datosComprobante } from "./datos";
import * as subir from "../root/rutas/subir";
import * as duplicado from "../root/rutas/duplicado";
import * as borrador from "../root/rutas/borrador";
import * as extraer from "../root/rutas/extraer";
import * as borrarBorrador from "../root/rutas/borrar-borrador";
import * as borrarPrevia from "../root/rutas/borrar-previa";
import * as uno from "../root/rutas/id";
import * as editar from "../root/rutas/editar";
import * as aprobar from "../root/rutas/aprobar";
import * as costos from "../root/rutas/costos";
import * as corregir from "../root/rutas/corregir";

const g = globalThis as any;
g.process ??= { env: {} };

type Usuario = { id: string; email: string | null };
// Rutas propias del panel. Mismo código que el tablero; el permiso sale de la casilla "comprobantes".
export async function cargaPanel(req: Request, env: any, token: string, user: Usuario, puede: boolean, nombre: string | null): Promise<Response | null> {
  const url = new URL(req.url);
  const p = url.pathname.replace(/^\/api\/carga/, "");
  g.process.env ??= {}; Object.assign(g.process.env, { ANTHROPIC_API_KEY: env.ANTHROPIC_API_KEY, NEXT_PUBLIC_SUPABASE_URL: env.SUPABASE_URL });
  const sb = clienteSb(env.SUPABASE_URL, env.SUPABASE_KEY, token);
  (req as any).nextUrl = url;
  const m = req.method;
  return als.run({ sb, user, rol: puede ? "administrador" : "sin_permiso", nombre: nombre || user.email, token }, async () => {
    if (p === "/datos" && m === "GET") return datosCarga();
    if (p === "/subir" && m === "POST") return subir.POST(req as any);
    if (p === "/duplicado" && m === "GET") return duplicado.GET(req as any);
    if (p === "/borrador" && m === "POST") return borrador.POST(req as any);
    const pc = p.match(/^\/proveedor\/(\d+)\/completar$/);
    if (pc && m === "POST") return extraer.COMPLETAR_PROVEEDOR(req as any, { params: Promise.resolve({ id: pc[1] }) });
    const r = p.match(/^\/c\/(\d+)(?:\/([a-z-]+))?$/);
    if (!r) return null;
    const id = r[1], acc = r[2] || "";
    const params = Promise.resolve({ id });
    if (!acc && m === "GET") return datosComprobante(parseInt(id));
    if (!acc && m === "DELETE") return uno.DELETE(req as any, { params });
    if (acc === "extraer" && m === "POST") return extraer.POST(req as any, { params });
    if (acc === "borrar-borrador" && m === "POST") return borrarBorrador.POST(req as any, { params });
    if (acc === "borrar-previa" && m === "GET") return borrarPrevia.GET(req as any, { params });
    if (acc === "editar" && m === "POST") return editar.POST(req as any, { params });
    if (acc === "aprobar" && m === "POST") return aprobar.POST(req as any, { params });
    if (acc === "costos" && m === "POST") return costos.POST(req as any, { params });
    if (acc === "corregir-efectos" && m === "POST") return corregir.POST(req as any, { params });
    return null;
  });
}
