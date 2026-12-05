import { NextRequest, NextResponse } from "next/server";
import { usuarioActual } from "@/lib/supabase/server";
import { TIPOS_COMPROBANTE } from "@/lib/tipos-comprobante";

type Efecto = "suma" | "resta" | "sin_accion";
const EFECTOS = ["suma", "resta", "sin_accion"];
const efecto = (v: unknown, soloSuma = false): Efecto | undefined =>
  typeof v === "string" && EFECTOS.includes(v) && !(soloSuma && v === "resta") ? (v as Efecto) : undefined;

// Crea un comprobante en estado BORRADOR con la imagen ya subida.
// El número provisorio se reemplaza en la pantalla unificada antes de aprobar.
export async function POST(req: NextRequest) {
  const { user, rol, sb, nombre } = await usuarioActual();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  if (rol !== "administrador") return NextResponse.json({ error: "No autorizado" }, { status: 403 });

  // Opcionales (herramienta Cargar comprobante): cabecera elegida a mano y efectos de este comprobante.
  const body = await req.json().catch(() => null) as {
    id_proveedor?: number; imagen_path?: string; tipo_comprobante?: string; fecha_comprobante?: string;
    numero_comprobante?: string; efecto_cta_cte?: string; efecto_stock?: string; efecto_costo?: string; nota?: string;
  } | null;
  const idProveedor = Number(body?.id_proveedor);
  if (!Number.isInteger(idProveedor) || idProveedor <= 0) return NextResponse.json({ error: "Elegí un proveedor" }, { status: 400 });

  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
  const tipo = body?.tipo_comprobante && (TIPOS_COMPROBANTE as readonly string[]).includes(body.tipo_comprobante) ? body.tipo_comprobante : null;
  if (body?.tipo_comprobante && !tipo) return NextResponse.json({ error: "Tipo de comprobante inválido" }, { status: 400 });
  const fecha = body?.fecha_comprobante && /^\d{4}-\d{2}-\d{2}$/.test(body.fecha_comprobante) ? body.fecha_comprobante : null;
  const numero = body?.numero_comprobante?.trim().slice(0, 50) || null;
  const nota = body?.nota?.trim().slice(0, 2000) || null;
  const efectos = {
    efecto_cta_cte: efecto(body?.efecto_cta_cte), efecto_stock: efecto(body?.efecto_stock), efecto_costo: efecto(body?.efecto_costo, true),
  };
  const conEfectos = Object.fromEntries(Object.entries(efectos).filter(([, v]) => v));

  const base = {
    id_proveedor: idProveedor,
    tipo_comprobante: tipo ?? "FACTURA_A",
    numero_comprobante: numero ?? `BORRADOR-${Date.now()}`,
    fecha_comprobante: fecha ?? hoy,
    estado: "BORRADOR",
    usuario_responsable: (nombre || user.email || "admin").slice(0, 150),
    ...(nota ? { nota_revision: nota } : {}),
  };

  const conImagen = { ...base, ...conEfectos, ...(body?.imagen_path ? { imagen_path: body.imagen_path } : {}) };
  let ins = await sb.from("comprobantes_compra").insert(conImagen).select("id_comprobante").single();
  if (ins.error?.code === "42703" || ins.error?.code === "PGRST204") {
    ins = await sb.from("comprobantes_compra").insert(base).select("id_comprobante").single();
  }
  if (ins.error?.code === "23505") return NextResponse.json({ error: "Ya existe un comprobante con ese tipo y número para este proveedor.", duplicado: true }, { status: 409 });
  if (ins.error) return NextResponse.json({ error: ins.error.message }, { status: 500 });

  return NextResponse.json({ id_comprobante: ins.data.id_comprobante });
}
