import { guardia } from "@/lib/permisos";
import { supabaseServer, usuarioActual } from "@/lib/supabase/server";
import Mostrador from "./mostrador";

export const metadata = { title: "Mostrador | De Todo Un Poquito" };

// Herramienta rápida de mostrador: calculadora que anota montos en la caja y caja del día con PIN.
// La venta con productos (descuenta stock) sigue en Ventas › Nueva venta.
export default async function Page() {
  await guardia("ventas");
  const { rol } = await usuarioActual();
  const sb = await supabaseServer();
  const { data } = await sb.from("medios_pago").select("id_medio,nombre").eq("activo", true).order("id_medio");
  return <Mostrador medios={data ?? []} esAdmin={rol === "administrador"} />;
}
