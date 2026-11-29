import { NextRequest, NextResponse } from 'next/server';
import { usuarioActual } from '@/lib/supabase/server';
import { guardarVinculo, quitarVinculo, SQL_VINCULOS } from '@/lib/vinculos-lista';

// Guarda (o quita, con id_producto null) el vínculo de una fila de lista en el momento en que se elige.
// POST { id_proveedor, descripcion, codigo?, id_producto: number | null } → { ok, guardado, aviso? }
export async function POST(request: NextRequest) {
  const { sb, user, rol, nombre } = await usuarioActual();
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
  if (rol !== 'administrador') return NextResponse.json({ error: 'No autorizado' }, { status: 403 });

  const b = await request.json().catch(() => null) as { id_proveedor?: unknown; descripcion?: unknown; codigo?: unknown; id_producto?: unknown } | null;
  const idProveedor = Number(b?.id_proveedor);
  const descripcion = String(b?.descripcion ?? '').trim().slice(0, 500);
  const codigo = String(b?.codigo ?? '').trim().slice(0, 100) || null;
  if (!Number.isInteger(idProveedor) || idProveedor <= 0 || !descripcion) return NextResponse.json({ error: 'Faltan el proveedor o la descripción' }, { status: 400 });

  if (b?.id_producto == null) {
    const error = await quitarVinculo(sb, idProveedor, descripcion, codigo);
    return error ? NextResponse.json({ error }, { status: 500 }) : NextResponse.json({ ok: true, guardado: true });
  }

  const idProducto = Number(b.id_producto);
  if (!Number.isInteger(idProducto) || idProducto <= 0) return NextResponse.json({ error: 'Producto inválido' }, { status: 400 });
  const r = await guardarVinculo(sb, { id_proveedor: idProveedor, id_producto: idProducto, descripcion, codigo, usuario: String(nombre || user.email || 'admin') });
  if (r.error) return NextResponse.json({ error: r.error }, { status: 500 });
  return NextResponse.json({ ok: true, guardado: r.guardado, ...(r.guardado ? {} : { aviso: `El vínculo no queda guardado para la próxima lista: falta correr ${SQL_VINCULOS}.` }) });
}
