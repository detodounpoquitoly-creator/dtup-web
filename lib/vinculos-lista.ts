// Vínculos "fila de la lista del proveedor → producto" que quedan guardados para las próximas listas
// (tabla vinculo_lista_proveedor, migración 20261201_vinculo_lista_proveedor.sql). Admite varios nombres y códigos
// por producto. Además se asegura el alias del proveedor, porque historial_costos_producto depende de él.
// Si la tabla todavía no existe, todo sigue funcionando y se avisa que el vínculo no queda guardado.
import type { SupabaseClient } from "@supabase/supabase-js";

export const SQL_VINCULOS = "supabase/migrations/20261201_vinculo_lista_proveedor.sql";

// Misma fila aunque cambien mayúsculas, tildes, signos o el espacio entre número y unidad ("15Kg." = "15 kg").
export const claveDescripcion = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/(\d)[,.](\d)/g, "$1#$2")
    .replace(/(\d)([a-z])/g, "$1 $2").replace(/([a-z])(\d)/g, "$1 $2")
    .replace(/[^a-z0-9#%+]+/g, " ")
    .replace(/#/g, ".")
    .trim();
export const claveCodigo = (s: string) => s.replace(/\s+/g, "").toLowerCase();

type Err = { code?: string; message: string } | null;
export const faltaTabla = (e: Err) => !!e && (e.code === "42P01" || e.code === "PGRST205" || /vinculo_lista_proveedor.*(does not exist|schema cache)/i.test(e.message));

export type Vinculos = { disponible: boolean; porDescripcion: Map<string, number>; porCodigo: Map<string, number> };

export async function leerVinculos(sb: SupabaseClient, idProveedor: number): Promise<Vinculos> {
  const v: Vinculos = { disponible: true, porDescripcion: new Map(), porCodigo: new Map() };
  for (let desde = 0; ; desde += 1000) {
    const r = await sb.from("vinculo_lista_proveedor").select("tipo,clave,id_producto").eq("id_proveedor", idProveedor).order("id_vinculo").range(desde, desde + 999);
    if (r.error) {
      if (faltaTabla(r.error)) return { ...v, disponible: false };
      throw new Error(r.error.message);
    }
    const filas = (r.data ?? []) as { tipo: string; clave: string; id_producto: number }[];
    for (const f of filas) (f.tipo === "codigo" ? v.porCodigo : v.porDescripcion).set(f.clave, f.id_producto);
    if (filas.length < 1000) return v;
  }
}

// Alias del producto con este proveedor (uno solo por producto). Si ya tiene uno, se respeta.
// Si la descripción ya es el alias de otro producto (se está corrigiendo), se guarda con el id del producto al final.
export async function asegurarAlias(sb: SupabaseClient, idProveedor: number, idProducto: number, descripcion: string, usuario: string): Promise<string | null> {
  const ya = await sb.from("alias_producto_proveedor").select("id_alias").eq("id_proveedor", idProveedor).eq("id_producto", idProducto).limit(1);
  if (ya.error) return ya.error.message;
  if (ya.data?.length) return null;
  const alta = (texto: string) => sb.from("alias_producto_proveedor").insert({ id_proveedor: idProveedor, descripcion_original: texto, id_producto: idProducto, usuario_responsable: usuario.slice(0, 100) });
  let r = await alta(descripcion);
  if (r.error?.code === "23505") r = await alta(`${descripcion} [${idProducto}]`);
  return r.error ? r.error.message : null;
}

export type VinculoNuevo = { id_proveedor: number; id_producto: number; descripcion: string; codigo?: string | null; usuario: string };

// guardado=false: falta la migración; el alias se asegura igual.
export async function guardarVinculo(sb: SupabaseClient, v: VinculoNuevo): Promise<{ guardado: boolean; error: string | null }> {
  const base = { id_proveedor: v.id_proveedor, id_producto: v.id_producto, usuario_responsable: v.usuario.slice(0, 150), fecha: new Date().toISOString() };
  const filas = [
    { ...base, tipo: "descripcion", clave: claveDescripcion(v.descripcion), texto_original: v.descripcion },
    ...(v.codigo ? [{ ...base, tipo: "codigo", clave: claveCodigo(v.codigo), texto_original: v.codigo }] : []),
  ].filter((f) => f.clave);
  const r = await sb.from("vinculo_lista_proveedor").upsert(filas, { onConflict: "id_proveedor,tipo,clave" });
  if (r.error && !faltaTabla(r.error)) return { guardado: false, error: r.error.message };
  const errorAlias = await asegurarAlias(sb, v.id_proveedor, v.id_producto, v.descripcion, v.usuario);
  return { guardado: !r.error, error: errorAlias };
}

export async function quitarVinculo(sb: SupabaseClient, idProveedor: number, descripcion: string, codigo?: string | null): Promise<string | null> {
  const claves: [string, string][] = [["descripcion", claveDescripcion(descripcion)]];
  if (codigo) claves.push(["codigo", claveCodigo(codigo)]);
  for (const [tipo, clave] of claves) {
    const r = await sb.from("vinculo_lista_proveedor").delete().eq("id_proveedor", idProveedor).eq("tipo", tipo).eq("clave", clave);
    if (r.error && !faltaTabla(r.error)) return r.error.message;
  }
  return null;
}
