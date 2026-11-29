import { NextRequest, NextResponse } from 'next/server';
import { usuarioActual } from '@/lib/supabase/server';
import { guardarPerfil, leerPerfil, limpiarPerfil, perfilSugerido, SQL_PERFIL } from '@/lib/perfil-lista';

// Datos de la lista de un proveedor.
// GET ?proveedor=<id> → { perfil, fecha, sugerido, aviso }   ·   POST { id_proveedor, perfil } → { ok, guardado, aviso? }
const AVISO = `Los datos de la lista no quedan guardados para la próxima: falta correr ${SQL_PERFIL}.`;

async function admin() {
  const s = await usuarioActual();
  if (!s.user) return { error: NextResponse.json({ error: 'No autenticado' }, { status: 401 }) };
  if (s.rol !== 'administrador') return { error: NextResponse.json({ error: 'No autorizado' }, { status: 403 }) };
  return { s, error: null };
}

export async function GET(req: NextRequest) {
  const a = await admin();
  if (a.error) return a.error;
  const id = Number(new URL(req.url).searchParams.get('proveedor'));
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: 'Proveedor inválido' }, { status: 400 });
  try {
    const r = await leerPerfil(a.s.sb, id);
    let sugerido = null;
    if (!r.perfil) {
      const { data } = await a.s.sb.from('proveedores').select('razon_social').eq('id_proveedor', id).maybeSingle();
      sugerido = data ? perfilSugerido(String(data.razon_social)) : null;
    }
    return NextResponse.json({ perfil: r.perfil, fecha: r.fecha, sugerido, aviso: r.disponible ? null : AVISO });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const a = await admin();
  if (a.error) return a.error;
  const b = await req.json().catch(() => null) as { id_proveedor?: unknown; perfil?: Record<string, unknown> } | null;
  const id = Number(b?.id_proveedor);
  if (!Number.isInteger(id) || id <= 0 || !b?.perfil) return NextResponse.json({ error: 'Faltan el proveedor o los datos' }, { status: 400 });
  const r = await guardarPerfil(a.s.sb, id, limpiarPerfil(b.perfil), String(a.s.nombre || a.s.user?.email || 'admin'));
  if (r.error) return NextResponse.json({ error: r.error }, { status: 500 });
  return NextResponse.json({ ok: true, guardado: r.guardado, ...(r.guardado ? {} : { aviso: AVISO }) });
}
