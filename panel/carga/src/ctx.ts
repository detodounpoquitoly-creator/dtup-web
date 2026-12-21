import { AsyncLocalStorage } from "node:async_hooks";
// Contexto de cada pedido: el cliente de Supabase con la sesión del usuario del panel.
export type Ctx = { sb: any; user: { id: string; email: string | null } | null; rol: string | null; nombre: string | null; token?: string };
export const als = new AsyncLocalStorage<Ctx>();
export const ctx = (): Ctx => {
  const c = als.getStore();
  if (!c) throw new Error("sin contexto");
  return c;
};
