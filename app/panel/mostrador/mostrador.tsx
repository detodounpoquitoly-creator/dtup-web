"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Delete } from "lucide-react";

type Medio = { id_medio: number; nombre: string };
type Renglon = { tipo: "venta" | "anotado"; id: number; fecha: string; monto: number; medios: string[]; nota: string | null; detalle: string | null; usuario: string | null; anulado: boolean };
type Caja = { dia: string; hoy: string; total: number; porMedio: Record<string, number>; renglones: Renglon[]; migracion: boolean };

const money = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2 });
const num = (n: number) => n.toLocaleString("es-AR", { maximumFractionDigits: 2 });
const redondo = (n: number) => Math.round(n * 100) / 100;
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const TZ = "America/Argentina/Buenos_Aires";
const hora = (iso: string) => new Date(iso).toLocaleTimeString("es-AR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const fechaCorta = (dia: string) => dia.split("-").reverse().join("/");
const corrido = (dia: string, d: number) => { const x = new Date(`${dia}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + d); return x.toISOString().slice(0, 10); };

// La cuenta se guarda como texto ("5000*2+7500+1100") y se separa en renglones por + y −.
type Termino = { signo: 1 | -1; factores: { op: "*" | "/" | null; n: number }[]; valor: number; texto: string };
function separar(expr: string): Termino[] {
  const res: Termino[] = [];
  const re = /([+-]?)([^+-]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(expr))) {
    const signo = m[1] === "-" ? -1 : 1;
    const partes = m[2].split(/([*/])/);
    const factores: Termino["factores"] = [];
    for (let i = 0; i < partes.length; i += 2) {
      const n = Number(partes[i]);
      if (partes[i] === "" || !Number.isFinite(n)) continue; // operador al final: todavía no completo
      factores.push({ op: i === 0 ? null : (partes[i - 1] as "*" | "/"), n });
    }
    if (!factores.length) continue;
    const valor = factores.reduce((a, f) => (f.op === "*" ? a * f.n : f.op === "/" ? (f.n ? a / f.n : a) : f.n), 0);
    const texto = factores.map((f) => (f.op === "*" ? ` ×${num(f.n)}` : f.op === "/" ? ` ÷${num(f.n)}` : num(f.n))).join("");
    res.push({ signo, factores, valor: redondo(valor), texto });
  }
  return res;
}

export default function Mostrador({ medios, esAdmin }: { medios: Medio[]; esAdmin: boolean }) {
  const efectivo = medios.find((m) => norm(m.nombre).includes("efectivo"))?.id_medio ?? medios[0]?.id_medio ?? null;
  const [expr, setExpr] = useState("");
  const [medio, setMedio] = useState<number | null>(efectivo);
  const [nota, setNota] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);

  const terminos = useMemo(() => separar(expr), [expr]);
  const total = redondo(terminos.reduce((a, t) => a + t.signo * t.valor, 0));

  const tecla = useCallback((k: string) => {
    setMsg(null);
    setExpr((e) => {
      const ult = e.slice(-1);
      const esOp = (c: string) => "+-*/".includes(c);
      if (/^\d$/.test(k)) return e + k;
      if (k === ".") {
        const actual = e.split(/[+\-*/]/).pop() ?? "";
        return actual.includes(".") ? e : e + (actual === "" ? "0." : ".");
      }
      if (k === "⌫") return e.slice(0, -1);
      if (k === "Enter") k = "+"; // Enter = nuevo renglón, como una sumadora
      if (esOp(k)) {
        if (e === "") return k === "-" ? "-" : e;
        if (esOp(ult)) return e.slice(0, -1) + k;
        return e + k;
      }
      return e;
    });
  }, []);
  const borrar = useCallback(() => { setExpr(""); setMsg(null); }, []);

  // Teclado físico (si no se está escribiendo en un campo).
  useEffect(() => {
    function onKey(ev: KeyboardEvent) {
      const t = ev.target as HTMLElement;
      if (t.closest("input, textarea, select")) return;
      if (/^[\d.+\-*/]$/.test(ev.key)) { ev.preventDefault(); tecla(ev.key); }
      else if (ev.key === ",") { ev.preventDefault(); tecla("."); }
      else if (ev.key === "Enter") { ev.preventDefault(); tecla("Enter"); }
      else if (ev.key === "Backspace") { ev.preventDefault(); tecla("⌫"); }
      else if (ev.key === "Escape") { ev.preventDefault(); borrar(); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tecla, borrar]);

  async function anotar() {
    if (!total) return setMsg({ ok: false, t: "No hay nada para anotar." });
    setEnviando(true); setMsg(null);
    const detalle = terminos.map((t) => `${t.signo < 0 ? "−" : "+"}${t.texto}`).join(" ");
    const r = await fetch("/api/mostrador/anotar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ monto: total, id_medio: medio, nota, detalle }) });
    const j = await r.json().catch(() => ({}));
    setEnviando(false);
    if (!r.ok) return setMsg({ ok: false, t: j.error ?? "No se pudo anotar." });
    setMsg({ ok: true, t: `${money(total)} anotado${total < 0 ? " como egreso" : ""}.` });
    setExpr(""); setNota(""); setMedio(efectivo);
    if (caja) cargar(caja.dia); // si la caja está abierta, se actualiza
  }

  // ---- Caja con PIN ----
  const [pin, setPin] = useState("");
  const [pidePin, setPidePin] = useState(false);
  const [caja, setCaja] = useState<Caja | null>(null);
  const [errCaja, setErrCaja] = useState("");
  const [sinPin, setSinPin] = useState(false);
  const [nuevoPin, setNuevoPin] = useState("");
  const [cargando, setCargando] = useState(false);

  async function cargar(dia?: string, conPin = pin) {
    setCargando(true); setErrCaja("");
    const r = await fetch("/api/mostrador/caja", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin: conPin, dia }) });
    const j = await r.json().catch(() => ({}));
    setCargando(false);
    if (j.sinPin) { setSinPin(true); setPidePin(false); return; }
    if (!r.ok) { setErrCaja(j.error ?? "No se pudo abrir la caja."); setCaja(null); return; }
    setCaja(j); setPidePin(false); setSinPin(false);
  }
  function cerrar() { setCaja(null); setPin(""); setPidePin(false); setErrCaja(""); }
  // Por las dudas, la caja se tapa sola a los 2 minutos.
  useEffect(() => { if (!caja) return; const t = setTimeout(cerrar, 120_000); return () => clearTimeout(t); }, [caja]);

  async function fijarPin() {
    setErrCaja("");
    const r = await fetch("/api/mostrador/pin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nuevo: nuevoPin }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return setErrCaja(j.error ?? "No se pudo guardar el PIN.");
    setPin(nuevoPin); setNuevoPin(""); setSinPin(false);
    cargar(undefined, nuevoPin);
  }
  async function anular(x: Renglon) {
    if (!window.confirm(`¿Anular ${money(x.monto)} de las ${hora(x.fecha)}? Queda tachado y deja de sumar.`)) return;
    const r = await fetch("/api/mostrador/anular", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: x.id, pin }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return setErrCaja(j.error ?? "No se pudo anular.");
    if (caja) cargar(caja.dia);
  }
  async function abrirCaja() {
    if (caja) return cerrar();
    setErrCaja("");
    // Primero pregunta si hay PIN fijado (sin PIN no cuenta como intento): si no hay, muestra el alta.
    const r = await fetch("/api/mostrador/caja", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin: "" }) });
    const j = await r.json().catch(() => ({}));
    if (j.sinPin) { setSinPin(true); return; }
    if (r.status === 409 || r.status === 429) { setErrCaja(j.error ?? ""); return; }
    setPidePin(true);
  }

  const btn = "grid place-items-center rounded-lg border border-line bg-panel text-xl font-semibold active:bg-hover hover:bg-hover select-none";
  const campo = "rounded-lg border border-line bg-panel px-3 py-2.5 text-sm outline-none focus:border-fg";

  return (
    <div className="mx-auto grid max-w-5xl gap-4 lg:grid-cols-2">
      {/* Calculadora: primero en el celular */}
      <section className="order-1 space-y-3 rounded-xl border border-line bg-panel p-4 lg:order-2">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-sm font-semibold text-muted">Mostrador</h1>
          <Link href="/panel/ventas" className="text-xs text-muted underline hover:text-fg">Venta con productos →</Link>
        </div>
        <p className={`text-3xl font-bold ${total < 0 ? "text-muted" : ""}`} aria-live="polite">TOTAL {money(total)}</p>
        <div className="min-h-20 rounded-lg border border-line px-3 py-2 text-right font-mono text-lg">
          {terminos.length === 0 && <p className="text-sm text-muted">Escribí montos. + o Enter suma un renglón, − resta (egreso).</p>}
          {terminos.map((t, i) => (
            <p key={i}>{t.signo < 0 ? "−" : "+"}{t.texto}{t.factores.length > 1 ? ` = ${num(t.valor)}` : ""}</p>
          ))}
        </div>

        <div className="grid grid-cols-[1fr_auto] gap-3">
          <div className="grid grid-cols-4 gap-2" style={{ gridTemplateRows: "repeat(5, 3.5rem)" }}>
            <button onClick={abrirCaja} aria-label="Ver caja" className={btn}>{caja ? <EyeOff size={20} /> : <Eye size={20} />}</button>
            <button onClick={() => tecla("/")} className={btn}>÷</button>
            <button onClick={() => tecla("*")} className={btn}>×</button>
            <button onClick={() => tecla("-")} className={btn}>−</button>
            {["7", "8", "9"].map((k) => <button key={k} onClick={() => tecla(k)} className={btn}>{k}</button>)}
            <button onClick={() => tecla("+")} className={`${btn} row-span-2`}>+</button>
            {["4", "5", "6"].map((k) => <button key={k} onClick={() => tecla(k)} className={btn}>{k}</button>)}
            {["1", "2", "3"].map((k) => <button key={k} onClick={() => tecla(k)} className={btn}>{k}</button>)}
            <button onClick={() => tecla("Enter")} className={`${btn.replace("text-xl", "text-sm")} row-span-2`}>Enter</button>
            <button onClick={() => tecla("0")} className={`${btn} col-span-2`}>0</button>
            <button onClick={() => tecla(".")} className={btn}>,</button>
          </div>
          <div className="flex w-28 flex-col gap-2">
            <button onClick={borrar} className="min-h-14 rounded-lg border-2 border-fg px-2 text-sm font-bold">BORRAR</button>
            <button onClick={() => tecla("⌫")} aria-label="Borrar el último número" className="grid min-h-11 place-items-center rounded-lg border border-line hover:bg-hover"><Delete size={18} /></button>
            <button onClick={anotar} disabled={enviando || !total} className="min-h-20 rounded-lg bg-fg px-2 text-sm font-bold text-panel disabled:opacity-40">{enviando ? "..." : "ANOTAR"}</button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {medios.map((m) => (
            <button key={m.id_medio} aria-pressed={medio === m.id_medio} onClick={() => setMedio(m.id_medio)}
              className={`min-h-11 rounded-lg border px-2 text-xs font-medium ${medio === m.id_medio ? "border-fg bg-fg text-panel" : "border-line hover:bg-hover"}`}>{m.nombre}</button>
          ))}
        </div>
        <input value={nota} onChange={(e) => setNota(e.target.value)} maxLength={200} placeholder="Escribir… (nota opcional, ej.: Envío calle…)"
          className={`${campo} w-full`} aria-label="Nota" />
        {msg && <p role="status" className={`text-sm ${msg.ok ? "" : "font-semibold text-fg"}`}>{msg.t}</p>}
      </section>

      {/* Caja del día, tapada hasta poner el PIN */}
      <section className="order-2 space-y-3 rounded-xl border border-line bg-panel p-4 lg:order-1">
        <div className="flex items-center justify-between gap-2">
          <button onClick={abrirCaja} className="flex min-h-11 items-center gap-2 font-semibold">
            {caja ? <EyeOff size={22} /> : <Eye size={22} />} {caja ? "Ocultar" : "Ver"}
          </button>
          <span className="text-sm font-bold text-muted">CON PIN</span>
        </div>

        {pidePin && !caja && (
          <form onSubmit={(e) => { e.preventDefault(); cargar(); }} className="flex gap-2">
            <input autoFocus type="password" inputMode="numeric" autoComplete="off" maxLength={8} value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} placeholder="PIN" aria-label="PIN de la caja" className={`${campo} w-32 text-center tracking-widest`} />
            <button disabled={cargando || pin.length < 4} className="min-h-11 rounded-lg border border-line px-4 text-sm font-semibold hover:bg-hover disabled:opacity-50">{cargando ? "..." : "Abrir"}</button>
          </form>
        )}
        {sinPin && (esAdmin ? (
          <form onSubmit={(e) => { e.preventDefault(); fijarPin(); }} className="space-y-2">
            <p className="text-sm">Todavía no hay PIN. Fijá uno de 4 a 8 números: con él se abre la caja en cualquier celular del local.</p>
            <div className="flex gap-2">
              <input type="password" inputMode="numeric" autoComplete="new-password" maxLength={8} value={nuevoPin}
                onChange={(e) => setNuevoPin(e.target.value.replace(/\D/g, ""))} placeholder="PIN nuevo" className={`${campo} w-32 text-center tracking-widest`} />
              <button disabled={nuevoPin.length < 4} className="min-h-11 rounded-lg border border-line px-4 text-sm font-semibold hover:bg-hover disabled:opacity-50">Guardar PIN</button>
            </div>
          </form>
        ) : <p className="text-sm text-muted">Todavía no hay PIN de caja. Lo fija un administrador.</p>)}
        {errCaja && <p className="text-sm font-semibold text-fg">{errCaja}</p>}

        {!caja && !pidePin && !sinPin && <p className="py-10 text-center text-sm text-muted">La caja está tapada. Tocá Ver y poné el PIN.</p>}

        {caja && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xl font-bold">{fechaCorta(caja.dia)} · CAJA {money(caja.total)}</p>
              <div className="flex gap-1">
                <button onClick={() => cargar(corrido(caja.dia, -1))} className="min-h-11 rounded-lg border border-line px-3 text-sm hover:bg-hover" aria-label="Día anterior">←</button>
                {caja.dia < caja.hoy && <button onClick={() => cargar(corrido(caja.dia, 1))} className="min-h-11 rounded-lg border border-line px-3 text-sm hover:bg-hover" aria-label="Día siguiente">→</button>}
              </div>
            </div>
            {caja.migracion && <p className="text-sm font-semibold text-fg">Falta correr la migración de la caja: por ahora solo se ven las ventas con productos.</p>}
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              {Object.entries(caja.porMedio).sort((a, b) => b[1] - a[1]).map(([k, v]) => <span key={k}>{k} <b className="text-fg">{money(v)}</b></span>)}
            </div>
            <ul className="divide-y divide-line">
              {caja.renglones.length === 0 && <li className="py-6 text-center text-sm text-muted">Sin movimientos este día.</li>}
              {caja.renglones.map((x) => (
                <li key={`${x.tipo}-${x.id}`} className={`flex items-start gap-3 py-2 text-sm ${x.anulado ? "text-muted line-through" : ""}`}>
                  <span className="w-12 shrink-0 font-semibold">{hora(x.fecha)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="font-semibold">{money(x.monto)}</span>
                    {x.nota && <span> · {x.nota}</span>}
                    <span className="block text-xs text-muted">
                      {x.tipo === "venta" ? <Link href={`/ticket/${x.id}`} target="_blank" className="underline">Venta #{x.id}</Link> : (x.detalle ?? "Calculadora")}
                      {" · "}{x.medios.join(" + ")}{x.usuario ? ` · ${x.usuario}` : ""}
                    </span>
                  </span>
                  {x.tipo === "anotado" && !x.anulado && (
                    <button onClick={() => anular(x)} className="shrink-0 text-xs text-muted underline hover:text-fg">Anular</button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
