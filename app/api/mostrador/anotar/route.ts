import { NextResponse, type NextRequest } from "next/server";
import { usuarioActual } from "@/lib/supabase/server";
import { puede } from "@/lib/permisos";
import { faltaTabla, MSG_MIGRACION } from "@/lib/caja";

// Anota un monto de la calculadora del mostrador (negativo = egreso). No toca stock.
// Inserta con la sesión del usuario: la RLS exige permiso de ventas y usuario = auth.uid().
export async function POST(req: NextRequest) {
  const { sb, user, rol, permisos, nombre } = await usuarioActual();
  if (!user || !puede(rol, permisos, "ventas")) return NextResponse.json({ error: "No autorizado" }, { status: 403 });

  const b = await req.json().catch(() => ({}));
  const monto = Math.round(Number(b.monto) * 100) / 100;
  if (!Number.isFinite(monto) || monto === 0 || Math.abs(monto) > 100_000_000) {
    return NextResponse.json({ error: "El monto tiene que ser distinto de cero." }, { status: 400 });
  }
  const id_medio = b.id_medio == null ? null : Number(b.id_medio);
  if (id_medio !== null && !Number.isInteger(id_medio)) return NextResponse.json({ error: "Medio de pago inválido." }, { status: 400 });
  const nota = typeof b.nota === "string" && b.nota.trim() ? b.nota.trim().slice(0, 200) : null;
  const detalle = typeof b.detalle === "string" && b.detalle.trim() ? b.detalle.trim().slice(0, 500) : null;

  const { data, error } = await sb.from("caja_movimientos")
    .insert({ monto, id_medio, nota, detalle, usuario: user.id, usuario_nombre: nombre })
    .select("id").single();
  if (faltaTabla(error)) return NextResponse.json({ error: MSG_MIGRACION }, { status: 409 });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ id: data.id, monto });
}
