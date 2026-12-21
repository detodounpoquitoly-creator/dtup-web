// Las rutas que crean su propio cliente al cargar el módulo usan la sesión del pedido en curso.
import { ctx } from "../ctx";
export type SupabaseClient<A = any, B = any, C = any> = any;
export function createClient(..._a: unknown[]) {
  return new Proxy({}, { get: (_t, k) => { const sb = ctx().sb; const v = sb[k as string]; return typeof v === "function" ? v.bind(sb) : v; } });
}
