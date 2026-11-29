// Datos de la lista de cada proveedor: se cargan una vez y en las siguientes se confirman o editan.
// Tabla perfil_lista_proveedor (migración 20261202_perfil_lista_proveedor.sql). Sin la tabla, todo sigue funcionando.
// condicionesFila es la ÚNICA definición de qué descuento, IVA y percepciones se usan al cargar o confirmar una lista.
import type { SupabaseClient } from "@supabase/supabase-js";
import { IVA_DEFAULT, ivaDeProducto } from "@/lib/calculos-costos";
import { ENCABEZADOS_LISTAS } from "@/lib/listas-proveedores";

export const SQL_PERFIL = "supabase/migrations/20261202_perfil_lista_proveedor.sql";

// null = no cargado para el proveedor: se usa el dato de cada producto.
export type Condiciones = { iva_pct?: number | null; desc_pct?: number | null; piibb_pct?: number | null; piva_pct?: number | null };
export type PerfilLista = Condiciones & {
  separador: string; cabecera: boolean;
  columnas: { descripcion: string; precio: string; codigo: string; descuento: string };
  con_iva: boolean;
};

const pct = (v: unknown) => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) || Number(v) < 0 || Number(v) >= 100 ? null : Number(v));

export function limpiarCondiciones(c: Record<string, unknown> | null | undefined): Condiciones {
  return { iva_pct: pct(c?.iva_pct), desc_pct: pct(c?.desc_pct), piibb_pct: pct(c?.piibb_pct), piva_pct: pct(c?.piva_pct) };
}

export function limpiarPerfil(p: Record<string, unknown>): PerfilLista {
  const col = (p.columnas ?? {}) as Record<string, unknown>;
  const t = (v: unknown) => String(v ?? "").slice(0, 100);
  return {
    ...limpiarCondiciones(p), separador: t(p.separador) || "auto", cabecera: p.cabecera === true, con_iva: p.con_iva === true,
    columnas: { descripcion: t(col.descripcion), precio: t(col.precio), codigo: t(col.codigo), descuento: t(col.descuento) },
  };
}

// IVA: lo elegido en la fila; si no, el propio del producto cuando no es el general (p. ej. 10,5); si no, el del proveedor.
// Descuento: el de la columna de la lista (hasta 40 %); si no, el del proveedor; si no, el del producto.
// Percepciones: las del proveedor; si no están cargadas, las del producto.
export function condicionesFila(
  p: { iva_pct?: unknown; tiene_iva?: boolean | null; descuento_pct?: unknown; percepcion_pct?: unknown; retencion_pct?: unknown },
  c: Condiciones = {}, fila: { iva?: number | null; descuento?: number | null } = {},
) {
  const ivaProd = ivaDeProducto(p);
  const propio = p.iva_pct != null && p.iva_pct !== "" && ivaProd !== IVA_DEFAULT;
  const dFila = Number(fila.descuento) > 0 && Number(fila.descuento) <= 40 ? Number(fila.descuento) : null;
  return {
    ivaPct: pct(fila.iva) ?? (propio ? ivaProd : c.iva_pct ?? ivaProd),
    descPct: dFila ?? c.desc_pct ?? (Number(p.descuento_pct) || 0),
    piibbPct: c.piibb_pct ?? (Number(p.percepcion_pct) || 0),
    pivaPct: c.piva_pct ?? (Number(p.retencion_pct) || 0),
  };
}

type Err = { code?: string; message: string } | null;
const faltaTabla = (e: Err) => !!e && (e.code === "42P01" || e.code === "PGRST205" || /perfil_lista_proveedor.*(does not exist|schema cache)/i.test(e.message));

export async function leerPerfil(sb: SupabaseClient, idProveedor: number): Promise<{ perfil: PerfilLista | null; fecha: string | null; disponible: boolean }> {
  const r = await sb.from("perfil_lista_proveedor").select("datos,fecha").eq("id_proveedor", idProveedor).maybeSingle();
  if (r.error) {
    if (faltaTabla(r.error)) return { perfil: null, fecha: null, disponible: false };
    throw new Error(r.error.message);
  }
  const d = r.data as { datos?: Record<string, unknown>; fecha?: string } | null;
  return { perfil: d?.datos ? limpiarPerfil(d.datos) : null, fecha: d?.fecha ?? null, disponible: true };
}

export async function guardarPerfil(sb: SupabaseClient, idProveedor: number, perfil: PerfilLista, usuario: string): Promise<{ guardado: boolean; error: string | null }> {
  const r = await sb.from("perfil_lista_proveedor").upsert(
    { id_proveedor: idProveedor, datos: perfil, usuario_responsable: usuario.slice(0, 150), fecha: new Date().toISOString() }, { onConflict: "id_proveedor" });
  if (r.error) return { guardado: false, error: faltaTabla(r.error) ? null : r.error.message };
  return { guardado: true, error: null };
}

const simple = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

// Primera vez: lo que ya se relevó de la lista de ese proveedor (lib/listas-proveedores.ts). Es una propuesta para revisar.
export function perfilSugerido(razonSocial: string): { perfil: Partial<PerfilLista>; nota: string } | null {
  const r = simple(razonSocial);
  const e = ENCABEZADOS_LISTAS.find((x) => { const n = simple(x.proveedor); return !!r && (r === n || (n.length >= 4 && r.includes(n)) || (r.length >= 4 && n.includes(r))); });
  if (!e) return null;
  const buscar = (re: RegExp) => e.columnas.find((c) => re.test(simple(c))) ?? "";
  const precio = e.columnas.find((c) => simple(c) === simple(e.columnaX)) ?? "";
  const descripcion = buscar(/descripcion|producto|nombre|articulo|denominacion/);
  const columnas = e.formato === "tabla" && precio && descripcion ? { descripcion, precio, codigo: buscar(/^cod/), descuento: "" } : undefined;
  return {
    perfil: { ...(e.ivaEnX === "desconocido" ? {} : { con_iva: e.ivaEnX === "con_iva" }), ...(columnas ? { columnas, cabecera: true } : {}) },
    nota: `Relevado de la lista de ${e.proveedor}: el costo base sale de “${e.columnaX}”. ${e.notas}`,
  };
}
