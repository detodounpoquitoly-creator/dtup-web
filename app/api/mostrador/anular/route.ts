import { NextResponse, type NextRequest } from "next/server";
import { usuarioActual } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { puede } from "@/lib/permisos";
import { MSG_MIGRACION, verificarPin } from "@/lib/caja";

// Anular un monto anotado con la calculadora (queda tachado, no se borra). Exige el PIN.
// Las ventas con productos se anulan por su lado (devuelven stock), no desde acá.
export async function POST(req: NextRequest) {
  const { user, rol, permisos } = await usuarioActual();
  if (!user || !puede(rol, permisos, "ventas")) return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const id = Number(b.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Movimiento inválido." }, { status: 400 });

  const r = await verificarPin(user.id, b.pin);
  if (r === "migracion") return NextResponse.json({ error: MSG_MIGRACION }, { status: 409 });
  if (r !== "ok") return NextResponse.json({ error: r === "bloqueado" ? "Demasiados intentos. Probá en 5 minutos." : "PIN incorrecto." }, { status: 401 });

  const { data, error } = await supabaseAdmin().from("caja_movimientos")
    .update({ anulado: true, anulado_por: user.id, anulado_at: new Date().toISOString() })
    .eq("id", id).eq("anulado", false).select("id");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data?.length) return NextResponse.json({ error: "Ya estaba anulado o no existe." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
