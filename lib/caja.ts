// Caja del día del mostrador: helpers de servidor (PIN y lectura del día).
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { traerTodo } from "@/lib/supabase/todo";

export const TZ = "America/Argentina/Buenos_Aires";
export const hoyAR = () => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date()); // AAAA-MM-DD
export const diaValido = (d: unknown): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);

// Argentina es UTC−3 todo el año. Devuelve el rango del día en UTC (ISO).
export function rangoDia(dia: string) {
  const desde = new Date(`${dia}T03:00:00Z`);
  const hasta = new Date(desde.getTime() + 24 * 3600 * 1000);
  return { desde, hasta };
}

// Falta la migración 20261205_caja_movimientos.sql.
export const faltaTabla = (e: { code?: string; message?: string } | null) =>
  !!e && (e.code === "42P01" || e.code === "PGRST205" || /caja_(movimientos|pin)/.test(e.message ?? ""));
export const MSG_MIGRACION = "Falta correr la migración supabase/migrations/20261205_caja_movimientos.sql en el SQL Editor.";

// ---- PIN (scrypt con sal; solo se guarda el hash en caja_pin, tabla sin políticas) ----
export function hashPin(pin: string) {
  const sal = randomBytes(16);
  return `s1:${sal.toString("base64")}:${scryptSync(pin, sal, 32).toString("base64")}`;
}
function coincide(pin: string, guardado: string) {
  const [v, sal, hash] = guardado.split(":");
  if (v !== "s1" || !sal || !hash) return false;
  const a = scryptSync(pin, Buffer.from(sal, "base64"), 32);
  const b = Buffer.from(hash, "base64");
  return a.length === b.length && timingSafeEqual(a, b);
}
export const pinValido = (p: unknown): p is string => typeof p === "string" && /^\d{4,8}$/.test(p);

// Freno básico contra probar PINs: 5 errores cada 5 minutos por usuario (por instancia).
const errores = new Map<string, { n: number; t: number }>();
export function bloqueado(uid: string) {
  const e = errores.get(uid);
  return !!e && Date.now() - e.t < 5 * 60_000 && e.n >= 5;
}
function anotarError(uid: string) {
  const e = errores.get(uid);
  if (!e || Date.now() - e.t > 5 * 60_000) errores.set(uid, { n: 1, t: Date.now() });
  else e.n += 1;
}

// "sin_pin" si nunca se fijó, "ok" o "mal".
export async function verificarPin(uid: string, pin: unknown): Promise<"ok" | "mal" | "sin_pin" | "bloqueado" | "migracion"> {
  if (bloqueado(uid)) return "bloqueado";
  const { data, error } = await supabaseAdmin().from("caja_pin").select("hash").eq("id", 1).maybeSingle();
  if (faltaTabla(error)) return "migracion";
  if (!data?.hash) return "sin_pin";
  if (pinValido(pin) && coincide(pin, data.hash)) { errores.delete(uid); return "ok"; }
  if (pin === "" || pin == null) return "mal"; // consulta sin PIN (¿hay PIN fijado?): no cuenta como intento
  anotarError(uid);
  return "mal";
}

// ---- Lectura del día (con la clave de servicio: solo después de validar el PIN) ----
export type Renglon = {
  tipo: "venta" | "anotado"; id: number; fecha: string; monto: number; medios: string[];
  nota: string | null; detalle: string | null; usuario: string | null; anulado: boolean;
};
type VentaDB = { id_venta: number; fecha_venta: string; estado: string; total: number; usuario_responsable: string | null; pagos: { monto: number; medios_pago: { nombre: string } | null }[] };
type MovDB = { id: number; fecha: string; monto: number; nota: string | null; detalle: string | null; usuario_nombre: string | null; anulado: boolean; medios_pago: { nombre: string } | null };

export async function cajaDelDia(dia: string) {
  const sb = supabaseAdmin();
  const { desde, hasta } = rangoDia(dia);
  const sinZona = (d: Date) => d.toISOString().slice(0, 19); // ventas.fecha_venta es timestamp sin zona en UTC
  const [v, m] = await Promise.all([
    traerTodo<VentaDB>((a, b) => sb.from("ventas")
      .select("id_venta,fecha_venta,estado,total,usuario_responsable,pagos(monto,medios_pago(nombre))")
      .eq("canal", "MOSTRADOR").gte("fecha_venta", sinZona(desde)).lt("fecha_venta", sinZona(hasta))
      .order("id_venta").range(a, b) as unknown as PromiseLike<{ data: VentaDB[] | null; error: { message: string } | null }>),
    traerTodo<MovDB>((a, b) => sb.from("caja_movimientos")
      .select("id,fecha,monto,nota,detalle,usuario_nombre,anulado,medios_pago(nombre)")
      .gte("fecha", desde.toISOString()).lt("fecha", hasta.toISOString())
      .order("id").range(a, b) as unknown as PromiseLike<{ data: MovDB[] | null; error: { message: string; code?: string } | null }>),
  ]);
  if (v.error) throw new Error(v.error.message);
  const migracion = faltaTabla(m.error as { code?: string; message?: string } | null);
  if (m.error && !migracion) throw new Error(m.error.message);

  const renglones: Renglon[] = [
    ...(v.data ?? []).map((x) => ({
      tipo: "venta" as const, id: x.id_venta, fecha: new Date(`${x.fecha_venta}Z`).toISOString(), monto: Number(x.total),
      medios: x.pagos.map((p) => p.medios_pago?.nombre ?? "Sin medio"), nota: null, detalle: null,
      usuario: x.usuario_responsable, anulado: x.estado === "ANULADA",
    })),
    ...(m.data ?? []).map((x) => ({
      tipo: "anotado" as const, id: x.id, fecha: new Date(x.fecha).toISOString(), monto: Number(x.monto),
      medios: [x.medios_pago?.nombre ?? "Sin medio"], nota: x.nota, detalle: x.detalle,
      usuario: x.usuario_nombre, anulado: x.anulado,
    })),
  ].sort((a, b) => a.fecha.localeCompare(b.fecha));

  // Por medio: ventas según sus pagos (lo que falte, "Sin medio"); anotados según su medio.
  const porMedio: Record<string, number> = {};
  const sumar = (k: string, n: number) => { porMedio[k] = Math.round(((porMedio[k] ?? 0) + n) * 100) / 100; };
  for (const x of v.data ?? []) {
    if (x.estado === "ANULADA") continue;
    let pagado = 0;
    for (const p of x.pagos) { sumar(p.medios_pago?.nombre ?? "Sin medio", Number(p.monto)); pagado += Number(p.monto); }
    const falta = Math.round((Number(x.total) - pagado) * 100) / 100;
    if (falta > 0) sumar("Sin medio", falta);
  }
  for (const x of m.data ?? []) if (!x.anulado) sumar(x.medios_pago?.nombre ?? "Sin medio", Number(x.monto));
  const total = Math.round(renglones.filter((r) => !r.anulado).reduce((a, r) => a + r.monto, 0) * 100) / 100;
  return { dia, total, porMedio, renglones, migracion };
}
