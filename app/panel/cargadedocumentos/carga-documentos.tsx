"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import Link from "next/link";
import CargarLista from "../proveedores/cargar-lista";
import { achicarImagen, esTexto, leerTexto, subirDirecto, TOPE_PEDIDO } from "@/lib/archivo-cliente";

type Prov = { id_proveedor: number; razon_social: string };

export default function CargaDocumentos({ proveedores, tipoInicial, provInicial }: { proveedores: Prov[]; tipoInicial?: "comprobante" | "lista"; provInicial?: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const fotoRef = useRef<HTMLInputElement>(null);
  const [prov, setProv] = useState(provInicial && proveedores.some((p) => String(p.id_proveedor) === provInicial) ? provInicial : "");
  const [archivoTexto, setArchivoTexto] = useState<{ nombre: string; contenido: string } | null>(null); // CSV o TXT elegido
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  // Ly: la carga se conecta con las 3 vistas: comprobante -> Ingresos, lista -> Listas, proveedor -> Proveedores.
  const [tipo, setTipo] = useState<"comprobante" | "lista">(tipoInicial ?? "comprobante");
  const [modalLista, setModalLista] = useState(false);
  const [textoLista, setTextoLista] = useState("");
  const [ivaLista, setIvaLista] = useState<boolean | null>(null);
  const [fechaLista, setFechaLista] = useState<string | null>(null);

  async function elegir(elegido: File | null) {
    setMsg("");
    if (elegido && /\.(xlsx?|ods)$/i.test(elegido.name)) { setMsg("Excel no se lee todavía: en Excel usá Guardar como → CSV y elegí ese archivo."); return; }
    if (elegido && tipo === "comprobante" && esTexto(elegido)) { setMsg("Un CSV es una lista: cambiá el tipo a \"Lista de precios\"."); return; }
    const f = elegido ? await achicarImagen(elegido) : null;
    setFile(f);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(f && f.type.startsWith("image/") ? URL.createObjectURL(f) : null);
  }

  function descartar() {
    elegir(null);
    if (inputRef.current) inputRef.current.value = "";
    if (fotoRef.current) fotoRef.current.value = "";
  }

  async function leerLista() {
    if (!prov) return setMsg("Elegí el proveedor.");
    if (!file) return setMsg("Sacá la foto o elegí el archivo.");
    setBusy(true); setMsg("Leyendo la lista…");
    try {
      // Un CSV o TXT no necesita lectura: va directo a la carga, con las columnas guardadas del proveedor.
      if (esTexto(file)) {
        if (file.size > 5_000_000) { setMsg("El archivo pesa más de 5 MB."); return; }
        setTextoLista(""); setIvaLista(null); setFechaLista(null);
        setArchivoTexto({ nombre: file.name.replace(/\.(pdf)?Ocr\.csv$/i, "").replace(/\.(csv|txt)$/i, ""), contenido: await leerTexto(file) });
        setMsg(""); setModalLista(true);
        return;
      }
      let pedido: RequestInit;
      if (file.size > TOPE_PEDIDO) {
        pedido = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: await subirDirecto(file, "lista") }) };
      } else {
        const fd = new FormData();
        fd.append("archivo", file);
        pedido = { method: "POST", body: fd };
      }
      const r = await fetch("/api/admin/listas/leer", pedido);
      setArchivoTexto(null);
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setMsg(j.rechazar ? `Documento rechazado. ${j.motivo}` : (j.error ?? "No se pudo leer la lista")); return; }
      setFechaLista(j.fecha_lista ?? null);
      setTextoLista(j.texto ?? "");
      setIvaLista(j.precios_con_iva ?? null);
      setMsg(`Se leyeron ${j.filas} productos${j.observaciones ? ` (${j.observaciones})` : ""}. Revisá y simulá.`);
      setModalLista(true);
    } catch (e) { setMsg(`No se pudo leer la lista: ${e instanceof Error ? e.message : String(e)}`); } finally { setBusy(false); }
  }

  async function crearBorrador() {
    if (!prov) return setMsg("Elegí el proveedor.");
    if (!file) return setMsg("Sacá la foto o elegí el archivo.");
    setBusy(true); setMsg("");
    try {
      let ruta: string;
      if (file.size > TOPE_PEDIDO) {
        ruta = await subirDirecto(file, "comprobante");
      } else {
        const fd = new FormData();
        fd.append("archivo", file);
        const up = await fetch("/api/admin/comprobantes/subir", { method: "POST", body: fd });
        const upData = await up.json().catch(() => ({}));
        if (!up.ok) { setMsg(upData.error ?? "No se pudo subir el archivo"); return; }
        ruta = upData.path;
      }

      const r = await fetch("/api/admin/comprobantes/borrador", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_proveedor: Number(prov), imagen_path: ruta }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) { setMsg(data.error ?? "No se pudo crear el borrador"); return; }
      // Paso 1: el sistema lee el documento y completa los datos; si no puede, el borrador queda vacío para completar a mano.
      setMsg("Leyendo el documento…");
      const lec = await fetch(`/api/admin/comprobantes/${data.id_comprobante}/extraer`, { method: "POST" });
      const lecData = await lec.json().catch(() => ({}));
      if (lec.ok && lecData.documento === "lista") {
        setMsg("El documento es una lista de precios: usá el tipo \"Lista de precios\".");
        return;
      }
      router.push(`/panel/ingreso/revision/${data.id_comprobante}`);
    } catch (e) {
      setMsg(`No se pudo subir el archivo: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-line bg-panel p-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-sm">Tipo de documento
          <select value={tipo} onChange={(e) => { descartar(); setTipo(e.target.value as "comprobante" | "lista"); setMsg(""); }}
            className="ml-2 rounded-lg border border-line bg-panel px-3 py-2">
            <option value="comprobante">Comprobante → Ingresos</option>
            <option value="lista">Lista de precios → Listas</option>
          </select>
        </label>
        <span className="ml-auto flex flex-wrap gap-3 text-sm underline">
          <Link href="/panel/vistas/ingresos">Ir a Ingresos</Link>
          <Link href="/panel/vistas/lista">Ir a Listas</Link>
          <Link href="/panel/vistas/proveedor">Ir a Proveedores</Link>
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          Proveedor
          <select value={prov} onChange={(e) => setProv(e.target.value)} className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2">
            <option value="">Elegí el proveedor</option>
            {proveedores.map((p) => <option key={p.id_proveedor} value={p.id_proveedor}>{p.razon_social}</option>)}
          </select>
        </label>
        {/* El archivo se elige igual para un comprobante que para una lista. */}
        <div className="flex flex-wrap items-end gap-2">
          <input ref={inputRef} type="file" accept={tipo === "lista" ? "image/*,application/pdf,.csv,.txt,text/csv,text/plain" : "image/*,application/pdf"} className="hidden"
            onChange={(e) => elegir(e.target.files?.[0] ?? null)} />
          <input ref={fotoRef} type="file" accept="image/*" capture="environment" className="hidden"
            onChange={(e) => elegir(e.target.files?.[0] ?? null)} />
          <button type="button" onClick={() => inputRef.current?.click()} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold">
            {tipo === "lista" ? "Elegir archivo (CSV, PDF o foto)" : "Elegir archivo"}
          </button>
          <button type="button" onClick={() => fotoRef.current?.click()} className="rounded-lg border border-line px-4 py-2 text-sm">Sacar foto</button>
          {file && <button type="button" onClick={descartar} className="rounded-lg border border-line px-4 py-2 text-sm">Descartar</button>}
          {tipo === "lista" && (
            <button type="button" disabled={!prov} onClick={() => { setArchivoTexto(null); setTextoLista(""); setIvaLista(null); setFechaLista(null); setModalLista(true); }}
              className="rounded-lg border border-accent px-4 py-2 text-sm font-semibold text-accent disabled:opacity-40"
              title="Elegir un CSV que ya está en Drive, o pegar la lista">
              Elegir de Drive o pegar
            </button>
          )}
        </div>
      </div>

      {preview && (
        <div className="rounded-lg border border-line p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Vista previa" className="mx-auto max-h-80 rounded" />
        </div>
      )}
      {file && !preview && <p className="text-sm text-muted">Archivo: {file.name} ({(file.size / 1024 / 1024).toFixed(1)} MB)</p>}

      {tipo === "comprobante" ? (
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={crearBorrador} disabled={busy} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">
            {busy ? "Subiendo…" : "Crear borrador y completar"}
          </button>
          <span className="text-xs text-muted">Después completás tipo, número, fecha, totales e ítems, y aprobás. Los renglones se ven en Ingresos.</span>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={leerLista} disabled={busy || !file || !prov} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">
              {busy ? "Leyendo la lista…" : "Leer la lista y cargarla"}
            </button>
            <span className="text-xs text-muted">Confirmás los datos del proveedor, vinculás lo pendiente (queda guardado) y aplicás; los costos no cambian hasta Aplicar.</span>
          </div>
          <p className="text-sm text-muted">Los renglones aparecen en <Link className="underline" href="/panel/vistas/lista">Listas</Link>. Si el proveedor es nuevo, crealo desde <Link className="underline" href="/panel/vistas/proveedor">Proveedores</Link>.</p>
        </div>
      )}
      {msg && <p className="text-sm font-semibold text-accent">{msg}</p>}
      {modalLista && prov && (() => {
        const p = proveedores.find((x) => String(x.id_proveedor) === prov);
        if (!p) return null;
        return <CargarLista proveedor={p} archivoInicial={archivoTexto} textoInicial={textoLista || undefined} ivaInicial={ivaLista} fechaInicial={fechaLista} onCerrar={() => { setModalLista(false); setTextoLista(""); setArchivoTexto(null); }}
          onListo={(resumen) => { setModalLista(false); setMsg(resumen ?? "Lista cargada. Los renglones ya están en Listas."); router.refresh(); }} />;
      })()}
    </div>
  );
}
