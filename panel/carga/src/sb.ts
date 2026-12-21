import { PostgrestClient } from "@supabase/postgrest-js";
const RPC_PANEL: Record<string, string> = { borrar_comprobante: "panel_borrar_comprobante", borrar_comprobante_previa: "panel_borrar_comprobante_previa" };
// Archivos: solo lo que usan las rutas (subir, bajar, borrar y link firmado), con la sesión del usuario.
function storage(url: string, headers: Record<string, string>) {
  const base = `${url}/storage/v1`;
  const ruta = (p: string) => p.split("/").map(encodeURIComponent).join("/");
  const err = async (r: Response) => { let m = `HTTP ${r.status}`; try { const j: any = await r.json(); m = j.message || j.error || m; } catch {} return { message: String(m) }; };
  return {
    from(bucket: string) {
      return {
        async upload(path: string, file: Blob, o: { contentType?: string; upsert?: boolean } = {}) {
          const r = await fetch(`${base}/object/${bucket}/${ruta(path)}`, { method: "POST", headers: { ...headers, "content-type": o.contentType || "application/octet-stream", "x-upsert": o.upsert ? "true" : "false" }, body: file });
          return r.ok ? { data: { path }, error: null } : { data: null, error: await err(r) };
        },
        async download(path: string) {
          const r = await fetch(`${base}/object/${bucket}/${ruta(path)}`, { headers });
          return r.ok ? { data: await r.blob(), error: null } : { data: null, error: await err(r) };
        },
        async remove(paths: string[]) {
          const r = await fetch(`${base}/object/${bucket}`, { method: "DELETE", headers: { ...headers, "content-type": "application/json" }, body: JSON.stringify({ prefixes: paths }) });
          return r.ok ? { data: await r.json().catch(() => []), error: null } : { data: null, error: await err(r) };
        },
        async createSignedUrl(path: string, expiresIn: number) {
          const r = await fetch(`${base}/object/sign/${bucket}/${ruta(path)}`, { method: "POST", headers: { ...headers, "content-type": "application/json" }, body: JSON.stringify({ expiresIn }) });
          if (!r.ok) return { data: null, error: await err(r) };
          const j: any = await r.json();
          return { data: { signedUrl: `${base}${j.signedURL}` }, error: null };
        },
      };
    },
  };
}
// Cliente con la sesión del usuario del panel: lo mismo que el tablero hace con su cookie.
export function clienteSb(url: string, key: string, token: string) {
  const headers = { apikey: key, Authorization: `Bearer ${token}` };
  const rest = new PostgrestClient(`${url}/rest/v1`, { headers });
  return {
    from: (t: string) => rest.from(t),
    // borrar_comprobante y su previa no se pueden llamar con sesión de usuario: van por las versiones del panel, que controlan la casilla.
    rpc: (fn: string, args?: Record<string, unknown>, opts?: any) => rest.rpc(RPC_PANEL[fn] ?? fn, args, opts),
    storage: storage(url, headers),
  };
}
