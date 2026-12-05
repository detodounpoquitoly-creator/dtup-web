import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { traerTodo } from "@/lib/supabase/todo";

// Resumen de caja de un día (por defecto hoy, hora de Argentina): ventas de mostrador
// confirmadas y cuánto entró por cada medio de pago. Solo lectura.
const money = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2 });
const TZ = "America/Argentina/Buenos_Aires";
const hoyAR = () => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date()); // AAAA-MM-DD

// ventas.fecha_venta es timestamp sin zona guardado en UTC; Argentina es UTC−3 todo el año.
function rangoUTC(dia: string) {
  const desde = new Date(`${dia}T03:00:00Z`);
  const hasta = new Date(desde.getTime() + 24 * 3600 * 1000);
  const sinZona = (d: Date) => d.toISOString().slice(0, 19);
  return { desde: sinZona(desde), hasta: sinZona(hasta) };
}
function corrido(dia: string, dias: number) {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

type Pago = { monto: number; medios_pago: { nombre: string } | null };
type Venta = {
  id_venta: number; fecha_venta: string; estado: string; total: number; usuario_responsable: string | null;
  clientes: { nombre: string } | null; pagos: Pago[];
};

export default async function CajaHoy({ dia }: { dia?: string }) {
  const hoy = hoyAR();
  const elegido = dia && /^\d{4}-\d{2}-\d{2}$/.test(dia) && dia <= hoy ? dia : hoy;
  const { desde, hasta } = rangoUTC(elegido);
  const sb = await supabaseServer();
  const { data, error } = await traerTodo<Venta>((d, h) => sb.from("ventas")
    .select("id_venta,fecha_venta,estado,total,usuario_responsable,clientes(nombre),pagos(monto,medios_pago(nombre))")
    .eq("canal", "MOSTRADOR").gte("fecha_venta", desde).lt("fecha_venta", hasta)
    .order("id_venta", { ascending: false }).range(d, h) as unknown as PromiseLike<{ data: Venta[] | null; error: { message: string } | null }>);

  const ventas = data ?? [];
  const validas = ventas.filter((v) => v.estado !== "ANULADA");
  const total = validas.reduce((a, v) => a + Number(v.total), 0);
  const porMedio = new Map<string, number>();
  for (const v of validas) {
    const pagado = v.pagos.reduce((a, p) => a + Number(p.monto), 0);
    for (const p of v.pagos) porMedio.set(p.medios_pago?.nombre ?? "Sin medio", (porMedio.get(p.medios_pago?.nombre ?? "Sin medio") ?? 0) + Number(p.monto));
    const falta = Math.round((Number(v.total) - pagado) * 100) / 100;
    if (falta > 0) porMedio.set("Sin medio de pago", (porMedio.get("Sin medio de pago") ?? 0) + falta);
  }
  const medios = [...porMedio.entries()].sort((a, b) => b[1] - a[1]);
  const hora = (f: string) => new Date(`${f}Z`).toLocaleTimeString("es-AR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
  const titulo = new Date(`${elegido}T12:00:00Z`).toLocaleDateString("es-AR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
  const href = (d: string) => `/panel/ventas?tab=caja&dia=${d}`;
  const boton = "inline-flex min-h-11 items-center rounded-lg border border-line px-3 text-sm hover:bg-hover";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold first-letter:uppercase">{elegido === hoy ? "Hoy" : titulo}{elegido === hoy && <span className="ml-2 text-sm font-normal text-muted">{titulo}</span>}</h2>
        <div className="flex gap-2">
          <Link href={href(corrido(elegido, -1))} className={boton}>← Día anterior</Link>
          {elegido !== hoy && <Link href={href(corrido(elegido, 1))} className={boton}>Día siguiente →</Link>}
          {elegido !== hoy && <Link href={href(hoy)} className={boton}>Hoy</Link>}
        </div>
      </div>
      {error && <p className="font-semibold text-fg">{error.message}</p>}

      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="rounded-xl border border-line bg-panel p-4">
          <p className="text-xs font-semibold text-muted">Total vendido en mostrador</p>
          <p className="text-3xl font-bold">{money(total)}</p>
          <p className="text-sm text-muted">{validas.length} {validas.length === 1 ? "venta" : "ventas"}{ventas.length > validas.length ? ` · ${ventas.length - validas.length} anulada(s) sin contar` : ""}</p>
        </div>
        <div className="rounded-xl border border-line bg-panel p-4">
          <p className="mb-2 text-xs font-semibold text-muted">Por medio de pago</p>
          {medios.length === 0 && <p className="text-sm text-muted">Sin ventas este día.</p>}
          <ul className="divide-y divide-line">
            {medios.map(([n, m]) => (
              <li key={n} className="flex justify-between py-2 text-sm"><span>{n}</span><span className="font-semibold">{money(m)}</span></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-panel">
        {ventas.length === 0 && <p className="px-4 py-10 text-center text-sm text-muted">No hubo ventas de mostrador este día.</p>}
        {ventas.map((v) => (
          <div key={v.id_venta} className={`flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-4 py-3 text-sm last:border-0 ${v.estado === "ANULADA" ? "text-muted line-through" : ""}`}>
            <span className="w-14 font-semibold">{hora(v.fecha_venta)}</span>
            <span className="min-w-0 flex-1 truncate">#{v.id_venta} · {v.clientes?.nombre ?? "Consumidor final"}
              <span className="block text-xs text-muted">{v.pagos.map((p) => p.medios_pago?.nombre ?? "—").join(" + ") || "Sin medio de pago"}{v.usuario_responsable ? ` · ${v.usuario_responsable}` : ""}</span>
            </span>
            <span className="font-semibold">{money(Number(v.total))}</span>
            <Link href={`/ticket/${v.id_venta}`} target="_blank" className="underline hover:text-fg">Ticket</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
