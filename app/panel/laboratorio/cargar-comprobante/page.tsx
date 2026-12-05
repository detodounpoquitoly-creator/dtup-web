import { redirect } from "next/navigation";
import { usuarioActual } from "@/lib/supabase/server";
import CargarComprobante, { type Regla } from "./cargar-comprobante";

export const metadata = { title: "Cargar comprobante | De Todo Un Poquito" };

// Herramienta individual (boceto de Ly 05/12): archivo o cámara, proveedor, tipo, fecha, número, efectos y nota.
// Crea un BORRADOR con lo elegido; aprobar sigue siendo solo de Ly (aprobar_comprobante + trg_solo_aprobador).
export default async function Page() {
  const { rol, sb } = await usuarioActual();
  if (rol !== "administrador") redirect("/panel");

  const [{ data: provs }, { data: reglas }] = await Promise.all([
    sb.from("proveedores").select("id_proveedor,razon_social").order("razon_social"),
    sb.from("regla_impacto_proveedor").select("id_proveedor,tipo_comprobante,accion_cta_cte,accion_stock,accion_costo"),
  ]);

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div>
        <h1 className="text-xl font-bold">Cargar comprobante</h1>
        <p className="mt-1 text-sm text-muted">Queda como borrador. Solo Ly lo aprueba; hasta entonces no toca costos, cuentas ni stock.</p>
      </div>
      <CargarComprobante
        proveedores={(provs ?? []) as { id_proveedor: number; razon_social: string }[]}
        reglas={(reglas ?? []) as Regla[]} />
    </div>
  );
}
