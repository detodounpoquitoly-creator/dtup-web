// Datos de las dos pantallas, igual que las páginas del tablero (cargadedocumentos/page.tsx e ingreso/comprobantes/[id]/page.tsx).
import { ctx } from "./ctx";
const J = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

export async function datosCarga() {
  const { sb, user, rol } = ctx();
  if (!user) return J({ error: "No autenticado" }, 401);
  if (rol !== "administrador") return J({ error: "No autorizado" }, 403);
  const [{ data: provs }, { data: borradores }, { data: reglas }] = await Promise.all([
    sb.from("proveedores").select("id_proveedor,razon_social").order("razon_social"),
    sb.from("comprobantes_compra").select("id_comprobante,fecha_comprobante,id_proveedor,numero_comprobante,lectura_aviso").eq("estado", "BORRADOR").order("id_comprobante", { ascending: false }).limit(20),
    sb.from("regla_impacto_proveedor").select("id_proveedor,tipo_comprobante,accion_cta_cte,accion_stock,accion_costo"),
  ]);
  return J({ proveedores: provs ?? [], borradores: borradores ?? [], reglas: reglas ?? [] });
}

async function traerTodo(q: (a: number, b: number) => any) {
  const out: any[] = [];
  for (let a = 0; ; a += 1000) {
    const { data, error } = await q(a, a + 999);
    if (error) return { data: out, error };
    out.push(...(data ?? []));
    if (!data || data.length < 1000) return { data: out, error: null };
  }
}

export async function datosComprobante(idComp: number) {
  const { sb, user, rol } = ctx();
  if (!user) return J({ error: "No autenticado" }, 401);
  if (rol !== "administrador") return J({ error: "No autorizado" }, 403);
  if (!idComp) return J({ error: "Comprobante inválido" }, 400);
  const { data: comp } = await sb.from("comprobantes_compra").select("*").eq("id_comprobante", idComp).maybeSingle();
  if (!comp) return J({ error: "Comprobante no encontrado" }, 404);
  const [{ data: items }, { data: proveedores }, catalogo, { data: cuenta }] = await Promise.all([
    sb.from("items_compra").select("*").eq("id_comprobante", idComp).order("id_item"),
    sb.from("proveedores").select("id_proveedor,razon_social,cuit").order("razon_social"),
    traerTodo((a, b) => sb.from("productos").select("id_producto,nombre,codigo_ean,codigo_interno").eq("estado", "ACTIVO").order("id_producto").range(a, b)),
    sb.from("cuentas_proveedor").select("saldo_deuda,fecha_actualizacion").eq("id_proveedor", comp.id_proveedor).maybeSingle(),
  ]);
  const ids = [...new Set((items ?? []).map((i: any) => i.id_producto).filter((x: any) => !!x))];
  const [{ data: prodsBase }, { data: preciosProd }, { data: hijos }] = ids.length
    ? await Promise.all([
        sb.from("productos").select("id_producto,nombre,costo_base,descuento_pct,stock_actual").in("id_producto", ids),
        sb.from("precios").select("id_producto,costo_unitario").in("id_producto", ids),
        sb.from("productos").select("id_producto_padre,cantidad_fraccion,tipo_fraccion").eq("es_fraccion", true).in("id_producto_padre", ids),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];
  const finalPorProd = new Map((preciosProd ?? []).map((p: any) => [p.id_producto, Number(p.costo_unitario) || 0]));
  const productos = (prodsBase ?? []).map((p: any) => ({
    ...p,
    costo_final: finalPorProd.get(p.id_producto) ?? null,
    fracciones: (hijos ?? []).filter((h: any) => h.id_producto_padre === p.id_producto && Number(h.cantidad_fraccion) > 0)
      .map((h: any) => ({ cantidad: Number(h.cantidad_fraccion), tipo: h.tipo_fraccion as string | null }))
      .sort((a: any, b: any) => a.cantidad - b.cantidad),
  }));
  const costos = productos.map((p: any) => ({ id_producto: p.id_producto, costo_unitario: Number(p.costo_base) || 0 }));
  const prov = (proveedores ?? []).find((p: any) => p.id_proveedor === comp.id_proveedor);
  let imagenUrl: string | null = null;
  if (comp.imagen_path) {
    const { data: firmada } = await sb.storage.from("comprobantes").createSignedUrl(comp.imagen_path, 600);
    imagenUrl = firmada?.signedUrl ?? null;
  }
  return J({
    comp, items: items ?? [], proveedor: prov?.razon_social ?? "—", cuit: prov?.cuit ?? null,
    proveedores: proveedores ?? [], catalogo: catalogo.data ?? [], productos, costos, imagenUrl,
    saldoProveedor: cuenta ? Number(cuenta.saldo_deuda) : null,
  });
}
