import { NextResponse, type NextRequest } from "next/server";
import { usuarioActual } from "@/lib/supabase/server";
import { puede } from "@/lib/permisos";
import { cajaDelDia, diaValido, hoyAR, MSG_MIGRACION, verificarPin } from "@/lib/caja";

// Ver la caja del día: exige el PIN (también a los administradores), verificado acá en el servidor.
export async function POST(req: NextRequest) {
  const { user, rol, permisos } = await usuarioActual();
  if (!user || !puede(rol, permisos, "ventas")) return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  const b = await req.json().catch(() => ({}));

  const r = await verificarPin(user.id, b.pin);
  if (r === "migracion") return NextResponse.json({ error: MSG_MIGRACION }, { status: 409 });
  if (r === "sin_pin") return NextResponse.json({ sinPin: true, esAdmin: rol === "administrador" }, { status: 409 });
  if (r === "bloqueado") return NextResponse.json({ error: "Demasiados intentos. Probá en 5 minutos." }, { status: 429 });
  if (r === "mal") return NextResponse.json({ error: "PIN incorrecto." }, { status: 401 });

  const hoy = hoyAR();
  const dia = diaValido(b.dia) && b.dia <= hoy ? b.dia : hoy;
  try {
    return NextResponse.json({ ...(await cajaDelDia(dia)), hoy });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
