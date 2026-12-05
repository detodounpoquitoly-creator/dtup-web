import { NextResponse, type NextRequest } from "next/server";
import { usuarioActual } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { faltaTabla, hashPin, MSG_MIGRACION, pinValido, verificarPin } from "@/lib/caja";

// Fijar o cambiar el PIN de la caja. Solo administradores; para cambiarlo hay que dar el actual.
export async function POST(req: NextRequest) {
  const { user, rol } = await usuarioActual();
  if (!user || rol !== "administrador") return NextResponse.json({ error: "Solo un administrador fija el PIN." }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  if (!pinValido(b.nuevo)) return NextResponse.json({ error: "El PIN tiene que tener de 4 a 8 números." }, { status: 400 });

  const r = await verificarPin(user.id, b.actual);
  if (r === "migracion") return NextResponse.json({ error: MSG_MIGRACION }, { status: 409 });
  if (r === "bloqueado") return NextResponse.json({ error: "Demasiados intentos. Probá en 5 minutos." }, { status: 429 });
  if (r === "mal") return NextResponse.json({ error: "El PIN actual no coincide." }, { status: 401 });

  const { error } = await supabaseAdmin().from("caja_pin")
    .upsert({ id: 1, hash: hashPin(b.nuevo), actualizado_at: new Date().toISOString(), actualizado_por: user.id });
  if (faltaTabla(error)) return NextResponse.json({ error: MSG_MIGRACION }, { status: 409 });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
