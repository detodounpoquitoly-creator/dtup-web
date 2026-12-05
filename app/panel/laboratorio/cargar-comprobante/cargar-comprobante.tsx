"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { achicarImagen, subirDirecto, TOPE_PEDIDO } from "@/lib/archivo-cliente";
import { TIPOS_COMPROBANTE, labelTipoComprobante } from "@/lib/tipos-comprobante";

type Prov = { id_proveedor: number; razon_social: string };
type Accion = "suma" | "resta" | "sin_accion";
export type Regla = { id_proveedor: number; tipo_comprobante: string; accion_cta_cte: Accion; accion_stock: Accion; accion_costo: Accion };
type Clave = "cta" | "stock" | "costo";

const CAMPO = "mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2";
const hoy = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });

export default function CargarComprobante({ proveedores, reglas }: { proveedores: Prov[]; reglas: Regla[] }) {
  const router = useRouter();
  const archivoRef = useRef<HTMLInputElement>(null);
  const fotoRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [prov, setProv] = useState("");
  const [tipo, setTipo] = useState("FACTURA_A");
  const [fecha, setFecha] = useState(hoy());
  const [numero, setNumero] = useState("");
  const [nota, setNota] = useState("");
  // null = sigue la regla del proveedor + tipo; true/false = elegido a mano para este comprobante.
  const [manual, setManual] = useState<Record<Clave, boolean | null>>({ cta: null, stock: null, costo: null });
  const [confirmaDescuadre, setConfirmaDescuadre] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const regla = useMemo(() => reglas.find((r) => String(r.id_proveedor) === prov && r.tipo_comprobante === tipo) ?? null, [reglas, prov, tipo]);
  const deRegla: Record<Clave, boolean> = {
    cta: !!regla && regla.accion_cta_cte !== "sin_accion",
    stock: !!regla && regla.accion_stock !== "sin_accion",
    costo: !!regla && regla.accion_costo !== "sin_accion",
  };
  const tilde = (k: Clave) => manual[k] ?? deRegla[k];
  const cambiado = (["cta", "stock", "costo"] as Clave[]).some((k) => manual[k] !== null && manual[k] !== deRegla[k]);
  // Descuadre: cuenta y stock quedan distintos de lo que dice la regla (ej. suma mercadería sin sumar deuda).
  const descuadre = cambiado && tilde("cta") !== tilde("stock") && (manual.cta !== null || manual.stock !== null);

  async function elegir(f: File | null) {
    setMsg("");
    const chico = f ? await achicarImagen(f) : null;
    setFile(chico);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(chico && chico.type.startsWith("image/") ? URL.createObjectURL(chico) : null);
  }

  function cambiarCabecera(fn: () => void) {
    fn();
    setManual({ cta: null, stock: null, costo: null });
    setConfirmaDescuadre(false);
  }

  // Valor que se guarda en efecto_*: tildado = lo que dice la regla (o suma si no hay); destildado = sin_accion.
  function valor(k: Clave): Accion | undefined {
    if (manual[k] === null) return undefined; // sin tocar: decide la regla
    if (!manual[k]) return "sin_accion";
    const r = k === "cta" ? regla?.accion_cta_cte : k === "stock" ? regla?.accion_stock : regla?.accion_costo;
    return r && r !== "sin_accion" ? r : "suma";
  }

  async function guardar() {
    if (!file) return setMsg("Buscá el archivo o sacá la foto.");
    if (!prov) return setMsg("Elegí el proveedor.");
    if (!numero.trim()) return setMsg("Escribí el número del comprobante.");
    if (descuadre && !confirmaDescuadre) return setMsg("Confirmá el aviso de efectos antes de guardar.");
    setBusy(true); setMsg("Subiendo…");
    try {
      let ruta: string;
      if (file.size > TOPE_PEDIDO) ruta = await subirDirecto(file, "comprobante");
      else {
        const fd = new FormData();
        fd.append("archivo", file);
        const up = await fetch("/api/admin/comprobantes/subir", { method: "POST", body: fd });
        const j = await up.json().catch(() => ({}));
        if (!up.ok) { setMsg(j.error ?? "No se pudo subir el archivo"); return; }
        ruta = j.path;
      }
      const r = await fetch("/api/admin/comprobantes/borrador", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_proveedor: Number(prov), imagen_path: ruta, tipo_comprobante: tipo, fecha_comprobante: fecha,
          numero_comprobante: numero.trim(), nota: nota.trim() || undefined,
          efecto_cta_cte: valor("cta"), efecto_stock: valor("stock"), efecto_costo: valor("costo"),
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setMsg(d.error ?? "No se pudo crear el borrador"); return; }
      // Lee totales e ítems; con manual=1 no pisa tipo, número, fecha ni efectos elegidos acá.
      setMsg("Leyendo totales e ítems…");
      await fetch(`/api/admin/comprobantes/${d.id_comprobante}/extraer?manual=1`, { method: "POST" }).catch(() => null);
      router.push(`/panel/ingreso/revision/${d.id_comprobante}`);
    } catch (e) {
      setMsg(`No se pudo cargar: ${e instanceof Error ? e.message : String(e)}`);
    } finally { setBusy(false); }
  }

  const efectoCasilla = (k: Clave, texto: string) => (
    <label key={k} className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={tilde(k)} onChange={(e) => { setManual({ ...manual, [k]: e.target.checked }); setConfirmaDescuadre(false); }} />
      {texto}
    </label>
  );

  return (
    <div className="space-y-4 rounded-xl border border-line bg-panel p-4">
      <div className="grid grid-cols-2 gap-3">
        <input ref={archivoRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => elegir(e.target.files?.[0] ?? null)} />
        <input ref={fotoRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => elegir(e.target.files?.[0] ?? null)} />
        <button type="button" onClick={() => archivoRef.current?.click()} className="rounded-xl border border-line py-6 text-sm font-semibold">Buscar archivo</button>
        <button type="button" onClick={() => fotoRef.current?.click()} className="rounded-xl border border-line py-6 text-sm font-semibold">Cámara</button>
      </div>
      {preview && <img src={preview} alt="Vista previa" className="mx-auto max-h-64 rounded border border-line" />}
      {file && !preview && <p className="text-sm text-muted">Archivo: {file.name}</p>}

      <label className="block text-sm">Proveedor
        <select value={prov} onChange={(e) => cambiarCabecera(() => setProv(e.target.value))} className={CAMPO}>
          <option value="">Seleccionar proveedor</option>
          {proveedores.map((p) => <option key={p.id_proveedor} value={p.id_proveedor}>{p.razon_social}</option>)}
        </select>
      </label>
      <label className="block text-sm">Tipo
        <select value={tipo} onChange={(e) => cambiarCabecera(() => setTipo(e.target.value))} className={CAMPO}>
          {TIPOS_COMPROBANTE.map((t) => <option key={t} value={t}>{labelTipoComprobante(t)}</option>)}
        </select>
      </label>
      <label className="block text-sm">Fecha
        <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className={CAMPO} />
      </label>
      <label className="block text-sm">Número
        <input value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="0001-00012345" inputMode="numeric" className={CAMPO} />
      </label>

      <fieldset className="rounded-lg border border-line p-3">
        <legend className="px-1 text-sm font-semibold">Efectos</legend>
        <div className="flex flex-wrap gap-4">
          {efectoCasilla("costo", "Costos")}
          {efectoCasilla("cta", "Cuentas")}
          {efectoCasilla("stock", "Stock")}
        </div>
        <p className="mt-2 text-xs text-muted">
          {prov ? (regla ? "Vienen de la regla de este proveedor y tipo. Lo que cambies vale solo para este comprobante." : "Sin regla para este proveedor y tipo: elegí a mano.") : "Elegí el proveedor para ver su regla."}
        </p>
        {descuadre && (
          <label className="mt-2 flex items-start gap-2 rounded-lg border border-fg p-2 text-sm">
            <input type="checkbox" checked={confirmaDescuadre} onChange={(e) => setConfirmaDescuadre(e.target.checked)} className="mt-1" />
            <span>Ojo: {tilde("stock") ? "suma mercadería sin mover la cuenta del proveedor" : "mueve la cuenta del proveedor sin mover stock"}. Confirmo que es así.</span>
          </label>
        )}
      </fieldset>

      <label className="block text-sm">Escribir
        <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={3} placeholder="Nota para la revisión (opcional)" className={CAMPO} />
      </label>

      <button onClick={guardar} disabled={busy} className="w-full rounded-lg bg-fg py-3 text-sm font-semibold text-panel disabled:opacity-40">
        {busy ? "Cargando…" : "Cargar comprobante"}
      </button>
      {msg && <p className="text-sm">{msg}</p>}
    </div>
  );
}
