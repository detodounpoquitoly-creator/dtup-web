import { NextRequest, NextResponse } from "next/server";
import { usuarioActual } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

// URL firmada para subir un PDF o imagen grande directo al bucket privado (sin pasar por el límite de pedido de Vercel).
// Los de listas van a listas-tmp/ y el lector los borra después de leerlos.
const MAX = 10 * 1024 * 1024;
const TIPOS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };

export async function POST(req: NextRequest) {
  const { user, rol } = await usuarioActual();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  if (rol !== "administrador") return NextResponse.json({ error: "No autorizado" }, { status: 403 });

  const b = await req.json().catch(() => null) as { tipo?: string; peso?: number; destino?: string } | null;
  const ext = TIPOS[b?.tipo ?? ""];
  if (!ext) return NextResponse.json({ error: "Formato no admitido (JPG, PNG, WEBP o PDF)" }, { status: 415 });
  if (!(Number(b?.peso) > 0) || Number(b?.peso) > MAX) return NextResponse.json({ error: "El archivo supera los 10 MB" }, { status: 413 });

  const carpeta = b?.destino === "lista" ? "listas-tmp" : String(new Date().getFullYear());
  const path = `${carpeta}/${crypto.randomUUID()}.${ext}`;
  const r = await supabaseAdmin().storage.from("comprobantes").createSignedUploadUrl(path);
  if (r.error) return NextResponse.json({ error: r.error.message }, { status: 500 });
  return NextResponse.json({ path, token: r.data.token });
}
