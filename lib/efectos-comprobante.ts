// Efecto de un comprobante: el propio (comprobantes_compra.efecto_*) y, si no tiene, la regla del proveedor + tipo.
export type Accion = "suma" | "resta" | "sin_accion";
export type Efectos = { cta: Accion | null; stock: Accion | null; costo: Accion | null };
export type Regla = { accion_cta_cte?: string | null; accion_stock?: string | null; accion_costo?: string | null } | null | undefined;
export const ACCIONES: Accion[] = ["suma", "resta", "sin_accion"];
export const ACCIONES_COSTO: Accion[] = ["suma", "sin_accion"];
export const NOMBRE_ACCION: Record<Accion, string> = { suma: "Suma", resta: "Resta", sin_accion: "Sin acción" };

export function efectoFinal(propio: Partial<Efectos>, regla: Regla) {
  return {
    cta: (propio.cta ?? regla?.accion_cta_cte ?? "sin_accion") as Accion,
    stock: (propio.stock ?? regla?.accion_stock ?? "sin_accion") as Accion,
    costo: (propio.costo ?? regla?.accion_costo ?? "sin_accion") as Accion,
  };
}
