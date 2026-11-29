"use client";
// Carga de una lista de precios en texto (pegada o desde archivo .txt/.csv). Primero simula con las reglas de
// precios; recién con "Aplicar" escribe. Las filas se vinculan por alias, por código o por elección manual.
// Si no hay vínculo exacto, se sugieren productos parecidos y la persona confirma o elige otro en la fila.
import { useState, useEffect } from "react";
import type { FilaLista, ResultadoLista } from "@/lib/scripts/importar-lista";
import { lineasATabla, pareceLineas } from "@/lib/lista-lineas";
import { supabaseBrowser } from "@/lib/supabase/client";
import { traerTodo } from "@/lib/supabase/todo";
import { ALICUOTAS_IVA } from "@/lib/reglas-precios";
import { Aviso, Modal, btn, btnPrimary, etiqueta, hoy, inputCls, money } from "./ui";

const TANDA = 100; // filas por pedido al aplicar
type Campo = "desc_pct" | "iva_pct" | "piibb_pct" | "piva_pct";
const CAMPOS: [Campo, string][] = [["desc_pct", "Descuento %"], ["iva_pct", "IVA %"], ["piibb_pct", "PIIBB %"], ["piva_pct", "PIVA %"]];
const SEPARADORES: [string, string][] = [["auto", "Detectar"], [";", "Punto y coma"], [",", "Coma"], ["\t", "Tabulación"], ["|", "Barra |"], ["espacios", "2 o más espacios"], ["lineas", "Sin columnas (una línea por producto)"]];
const ESTADOS: Record<string, string> = {
  aplicar: "Se actualiza", aplicado: "Actualizado", sin_cambio: "Sin cambio", baja: "Bajó (a confirmar)", sin_vincular: "Sin vincular",
  sugerida: "Confirmar vínculo", sospechosa: "Revisar (+50%)", sin_margen: "Sin margen", invalida: "Inválida", error: "Error",
};

// Cada fila cae en un grupo: ya vinculada (alias, código o a mano), sugerida (hay que confirmarla) o sin vincular.
type Vista = "todas" | "vinculadas" | "sugeridas" | "sin_vincular";
const VISTAS: Record<Vista, string> = { todas: "Todas", vinculadas: "Vinculadas", sugeridas: "Sugeridas", sin_vincular: "Sin vincular" };
function grupoDe(f: FilaLista): Exclude<Vista, "todas"> | "otras" {
  if (f.vinculo) return "vinculadas";
  if (f.estado === "sugerida") return "sugeridas";
  if (f.estado === "sin_vincular") return "sin_vincular";
  return "otras";
}
function contar(filas: FilaLista[], v: Vista) {
  return v === "todas" ? filas.length : filas.filter((f) => grupoDe(f) === v).length;
}

function detectar(texto: string) {
  if (pareceLineas(texto)) return "lineas";
  const l = texto.split(/\r?\n/).slice(0, 10).join("\n");
  const n = (s: string) => (l.match(new RegExp(s === "|" ? "\\|" : s, "g")) || []).length;
  return ([";", "\t", "|"].find((s) => n(s) >= 2) ?? (/\S {2,}\S/.test(l) ? "espacios" : ","));
}

// Buscador de producto para una fila: escribís parte del nombre (palabras sueltas, sin importar acentos ni mayúsculas).
const sinAcentos = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function BuscarProducto({ sugeridas, catalogo, valorActual, disabled, onElegir }: {
  sugeridas: { id_producto: number; producto: string; score: number }[];
  catalogo: { id_producto: number; nombre: string }[];
  valorActual: number | undefined; disabled: boolean; onElegir: (id: number | null) => void;
}) {
  const [q, setQ] = useState("");
  const [abierto, setAbierto] = useState(false);
  const palabras = sinAcentos(q).split(/\s+/).filter(Boolean);
  const nombreActual = valorActual ? catalogo.find((p) => p.id_producto === valorActual)?.nombre : null;
  const coincidencias = palabras.length
    ? catalogo.filter((p) => palabras.every((w) => sinAcentos(p.nombre).includes(w))).slice(0, 15)
    : sugeridas.length ? [] : catalogo.slice(0, 15);
  return (
    <div className="relative min-w-72">
      <input
        className={inputCls + " text-xs py-1"}
        disabled={disabled}
        placeholder={nombreActual ?? "Buscar producto (escribí parte del nombre)"}
        value={q}
        onFocus={() => setAbierto(true)}
        onBlur={() => setAbierto(false)}
        onChange={(e) => { setQ(e.target.value); setAbierto(true); }}
      />
      {abierto && (
        <div className="absolute z-10 mt-1 max-h-72 w-full overflow-auto rounded-md border border-line bg-panel shadow-lg">
          {!q && sugeridas.length > 0 && (
            <div className="px-2 pt-1 text-[11px] uppercase text-muted">Parecidos</div>
          )}
          {!q && sugeridas.map((s) => (
            <button key={`s${s.id_producto}`} onMouseDown={(e) => { e.preventDefault(); onElegir(s.id_producto); setQ(""); }}
              className="block w-full px-2 py-1.5 text-left text-xs hover:bg-hover">
              {s.producto} <span className="text-muted">({Math.round(s.score * 100)}%)</span>
            </button>
          ))}
          {!q && sugeridas.length > 0 && <div className="px-2 pt-1 text-[11px] uppercase text-muted">Todos</div>}
          {coincidencias.map((p) => (
            <button key={p.id_producto} onMouseDown={(e) => { e.preventDefault(); onElegir(p.id_producto); setQ(""); }}
              className="block w-full px-2 py-1.5 text-left text-xs hover:bg-hover">
              {p.nombre}
            </button>
          ))}
          {palabras.length > 0 && coincidencias.length === 0 && (
            <div className="px-2 py-1.5 text-xs text-muted">Sin resultados para &quot;{q}&quot;</div>
          )}
          {valorActual && (
            <button onMouseDown={(e) => { e.preventDefault(); onElegir(null); setQ(""); }}
              className="block w-full border-t border-line px-2 py-1.5 text-left text-xs text-red-500 hover:bg-hover">
              Quitar vínculo
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function CargarLista({ proveedor, onCerrar, onListo, textoInicial, ivaInicial, fechaInicial, archivoInicial }: {
  proveedor: { id_proveedor: number; razon_social: string }; onCerrar: () => void; onListo: (resumen?: string) => void;
  // CSV o TXT elegido en Cargar documentos: conserva las columnas guardadas del proveedor.
  archivoInicial?: { nombre: string; contenido: string } | null;
  // Texto "descripcion;precio;codigo" leído del documento: llega cargado y listo para simular.
  textoInicial?: string;
  // Si la lectura detectó que los precios de la lista incluyen IVA.
  ivaInicial?: boolean | null;
  // Fecha de la lista leída del documento (AAAA-MM-DD): con ella se arman el Nro y el IdLista.
  fechaInicial?: string | null;
}) {
  const [texto, setTexto] = useState(textoInicial ?? archivoInicial?.contenido ?? "");
  // El costo base es neto: si la lista trae IVA incluido, el costo es precio ÷ 1,21.
  const [conIva, setConIva] = useState(ivaInicial === true);
  const [ivaLista, setIvaLista] = useState("21"); // alícuota requerida cuando la lista trae IVA incluido (Sí)
  const [nombre, setNombre] = useState(archivoInicial?.nombre || `Lista ${proveedor.razon_social} ${hoy()}`);
  const [fecha, setFecha] = useState(fechaInicial || hoy());
  const [sep, setSep] = useState(textoInicial ? ";" : "auto");
  const [cab, setCab] = useState(false);
  const [col, setCol] = useState({ descripcion: "1", precio: "2", codigo: textoInicial ? "3" : "", descuento: "" });
  const [res, setRes] = useState<ResultadoLista | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [vinculos, setVinculos] = useState<Record<number, number>>({}); // nº de fila → id_producto elegido a mano
  const [vista, setVista] = useState<Vista>("todas");
  const [aviso, setAviso] = useState("");
  const [cambiando, setCambiando] = useState<number | null>(null); // fila ya vinculada que se está corrigiendo
  const [catalogo, setCatalogo] = useState<{ id_producto: number; nombre: string }[]>([]); // se conserva entre recálculos
  // Datos de la lista de este proveedor: se cargan una vez y después se confirman o editan.
  const [cond, setCond] = useState<Record<Campo, string>>({ desc_pct: "", iva_pct: "", piibb_pct: "", piva_pct: "" });
  const [datosInfo, setDatosInfo] = useState("Leyendo los datos de la lista de este proveedor…");
  const [ivaFilas, setIvaFilas] = useState<Record<number, number>>({}); // IVA corregido en la fila
  const [confirmadas, setConfirmadas] = useState<Set<number>>(new Set()); // bajas o saltos tildados
  const [avance, setAvance] = useState("");
  const [formatoGuardado, setFormatoGuardado] = useState<{ separador: string; cabecera: boolean; columnas: Record<string, string> } | null>(null);
  // Ly: los OCR de las listas ya están en Drive (Proveedores/<prov>/Listas/*.pdfOcr.csv).
  const [archivosDrive, setArchivosDrive] = useState<{ id: string; nombre: string; modificado: string | null; contenido: string | null }[]>([]);
  const [avisoDrive, setAvisoDrive] = useState("");

  useEffect(() => {
    let vivo = true;
    fetch(`/api/admin/listas/archivos?proveedor=${proveedor.id_proveedor}`)
      .then((r) => r.json())
      .then((j) => { if (vivo) { setArchivosDrive(j.archivos ?? []); setAvisoDrive(j.aviso ?? j.error ?? ""); } })
      .catch(() => { if (vivo) setAvisoDrive("No se pudo leer Drive."); });
    return () => { vivo = false; };
  }, [proveedor.id_proveedor]);

  useEffect(() => {
    let vivo = true;
    fetch(`/api/admin/listas/perfil?proveedor=${proveedor.id_proveedor}`)
      .then((r) => r.json())
      .then((j) => {
        if (!vivo) return;
        const p = j.perfil ?? j.sugerido?.perfil;
        if (j.perfil) setFormatoGuardado({ separador: j.perfil.separador, cabecera: j.perfil.cabecera, columnas: j.perfil.columnas });
        if (p) {
          if (typeof p.con_iva === "boolean" && ivaInicial == null) setConIva(p.con_iva);
          const t = (v: unknown) => (v == null ? "" : String(v));
          setCond({ desc_pct: t(p.desc_pct), iva_pct: t(p.iva_pct), piibb_pct: t(p.piibb_pct), piva_pct: t(p.piva_pct) });
          if (p.con_iva && p.iva_pct != null) setIvaLista(String(p.iva_pct));
          // El texto leído de una foto o PDF ya viene con su separador y columnas.
          if (!textoInicial && p.columnas) {
            setCol((c) => ({ ...c, ...p.columnas }));
            setCab(p.cabecera === true);
            if (p.separador) setSep(p.separador);
          }
        }
        setDatosInfo(j.aviso ?? j.error ?? (j.perfil
          ? `Datos guardados el ${new Date(j.fecha).toLocaleDateString("es-AR")}: confirmalos o editalos.`
          : j.sugerido ? `Primera carga: revisá y guardá. ${j.sugerido.nota}` : "Primera carga de este proveedor: completá los datos. Quedan guardados."));
      })
      .catch(() => { if (vivo) setDatosInfo("No se pudieron leer los datos guardados."); });
    return () => { vivo = false; };
  }, [proveedor.id_proveedor, ivaInicial, textoInicial]);

  const numero = (v: string) => (v.trim() === "" ? null : Number(v.replace(",", ".")));
  const condiciones = () => ({ desc_pct: numero(cond.desc_pct), iva_pct: numero(cond.iva_pct), piibb_pct: numero(cond.piibb_pct), piva_pct: numero(cond.piva_pct) });

  async function guardarDatos() {
    try {
      const r = await fetch("/api/admin/listas/perfil", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_proveedor: proveedor.id_proveedor, perfil: { ...(textoInicial ? formatoGuardado ?? { separador: "auto", cabecera: false, columnas: { descripcion: "1", precio: "2", codigo: "", descuento: "" } } : { separador: sep, cabecera: cab, columnas: col }), con_iva: conIva, ...condiciones() } }),
      });
      const j = await r.json().catch(() => ({}));
      setDatosInfo(!r.ok ? `No se guardaron los datos: ${j.error ?? r.status}` : j.aviso ?? "Datos del proveedor guardados.");
    } catch (e) { setDatosInfo(`No se guardaron los datos: ${String(e)}`); }
  }

  async function leerArchivo(f: File | undefined) {
    if (!f) return;
    if (f.size > 5_000_000) return setError("El archivo pesa más de 5 MB");
    setTexto(await f.text()); setRes(null); setVinculos({});
  }

  // Cambiar separador, columnas o IVA obliga a simular de nuevo (las elecciones por número de fila ya no valen).
  const invalidar = () => { setRes(null); setVinculos({}); setIvaFilas({}); setConfirmadas(new Set()); setCambiando(null); };

  // Elegir (o quitar) un producto guarda el vínculo en el momento y recalcula solo esa fila.
  async function elegir(f: FilaLista, id: number | null) {
    setBusy(true); setError(null); setCambiando(null);
    try {
      const r = await fetch("/api/admin/listas/vincular", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_proveedor: proveedor.id_proveedor, descripcion: f.descripcion, codigo: f.codigo, id_producto: id }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setError(j.error || `No se pudo guardar el vínculo (error ${r.status})`); return; }
      setAviso(j.aviso ?? "");
    } catch (e) { setError(String(e)); return; } finally { setBusy(false); }
    const nuevo = { ...vinculos };
    if (id) nuevo[f.fila] = id; else delete nuevo[f.fila];
    setVinculos(nuevo);
    await enviar(nuevo, false, f.fila);
  }

  function pedido(extra: Record<string, unknown>) {
    const s = sep === "auto" ? detectar(texto) : sep;
    // "2 o más espacios": se pasa a tabulaciones para el lector CSV.
    const porLineas = s === "lineas";
    const contenido = porLineas ? lineasATabla(texto) : s === "espacios" ? texto.split(/\r?\n/).map((l) => l.trim().replace(/\s{2,}/g, "\t")).join("\n") : texto;
    const mapeo = {
      tipo_origen: "CSV", separador_csv: s === "espacios" || porLineas ? "\t" : s, fila_inicio: cab && !porLineas ? 2 : 1,
      columna_descripcion: porLineas ? "1" : col.descripcion, columna_precio: porLineas ? "2" : col.precio,
      columna_codigo: porLineas ? "3" : col.codigo || null, columna_descuento: porLineas ? null : col.descuento || null,
    };
    return fetch("/api/admin/listas/importar", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_proveedor: proveedor.id_proveedor, contenido, nombre_lista: nombre, fecha_lista: fecha, mapeo, lista_con_iva: conIva, lista_iva_pct: conIva ? Number(ivaLista) : undefined, condiciones: condiciones(), ...extra }),
    }).then(async (r) => {
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.errores?.join(" · ") || j.error || `Error ${r.status}`);
      return j as ResultadoLista;
    });
  }

  const conResumen = (previo: ResultadoLista, nuevas: FilaLista[]): ResultadoLista => {
    const filas = previo.filas.map((x) => nuevas.find((y) => y.fila === x.fila) ?? x);
    const resumen: ResultadoLista["resumen"] = {};
    for (const x of filas) resumen[x.estado] = (resumen[x.estado] ?? 0) + 1;
    return { ...previo, filas, resumen };
  };

  // Simular o cargar la lista (pendiente). Con soloFila, recalcula una sola.
  async function enviar(vin: Record<number, number> = vinculos, registrar = false, soloFila?: number, ivas: Record<number, number> = ivaFilas) {
    setBusy(true); setError(null);
    try {
      const nuevo = await pedido({ registrar, vinculos_confirmados: vin, iva_filas: ivas, solo_filas: soloFila ? [soloFila] : undefined });
      if (nuevo.catalogo) setCatalogo(nuevo.catalogo);
      if (!soloFila) { setRes(nuevo); setConfirmadas(new Set()); }
      else {
        // Una fila recalculada sola no puede ver repetidos: se controla acá.
        const fila = nuevo.filas[0];
        const otra = fila?.id_producto ? res?.filas.find((x) => x.fila !== fila.fila && x.id_producto === fila.id_producto && x.estado !== "invalida") : undefined;
        const revisada: FilaLista[] = fila && otra ? [{ ...fila, estado: "invalida", detalle: `Producto repetido (ya aparece en la fila ${otra.fila})` }] : nuevo.filas;
        setRes((previo) => (previo ? conResumen(previo, revisada) : nuevo));
        setConfirmadas((c) => { const n = new Set(c); n.delete(soloFila); return n; });
      }
      if (registrar) {
        const resumen = `Lista cargada: ${nuevo.registradas ?? 0} producto(s) guardados, sin cambiar costos ni precios.`;
        setAviso(resumen);
        await guardarDatos();
        if (nuevo.registradas) onListo(resumen);
      }
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  }

  // Aplica en tandas: se ve el avance y, si se corta, repetir no duplica (lo ya aplicado queda "sin cambio").
  async function aplicar() {
    if (!res) return;
    const filas = res.filas.filter((f) => f.estado !== "invalida" && (f.estado === "aplicar" || f.estado === "baja" || confirmadas.has(f.fila) || (f.vinculo === "manual" && !!f.id_producto))).map((f) => f.fila);
    setBusy(true); setError(null);
    const hechas: FilaLista[] = [];
    let completo = false;
    try {
      for (let i = 0; i < filas.length; i += TANDA) {
        setAvance(`Aplicando ${i} de ${filas.length}…`);
        const j = await pedido({ aplicar: true, solo_filas: filas.slice(i, i + TANDA), vinculos_confirmados: vinculos, iva_filas: ivaFilas, confirmadas: [...confirmadas] });
        hechas.push(...j.filas);
        if (j.errores.length) setAviso(j.errores.join(" · "));
      }
      await guardarDatos();
      completo = true;
    } catch (e) {
      setError(`Se cortó después de ${hechas.length} de ${filas.length} filas: ${e instanceof Error ? e.message : String(e)}. Podés volver a aplicar: no se duplica.`);
    } finally {
      const fallas = hechas.filter((f) => f.estado === "error").length;
      if (hechas.length) setRes({ ...conResumen(res, hechas), estado: fallas ? "aplicado_con_errores" : "aplicado" });
      // Con errores o cortada, la pantalla queda abierta para verlos.
      if (completo && !fallas) onListo(`Lista aplicada: ${hechas.filter((f) => f.estado === "aplicado").length} producto(s) actualizados.`);
      setConfirmadas(new Set()); setAvance(""); setBusy(false);
    }
  }

  const tildable = (f: FilaLista) => f.estado === "baja" || f.estado === "sospechosa";
  const aAplicar = (res?.filas.filter((f) => f.estado === "aplicar").length ?? 0) + confirmadas.size;
  const campoCol = (k: keyof typeof col, label: string) => (
    <label><span className={etiqueta}>{label}</span>
      <input className={inputCls} value={col[k]} onChange={(e) => { setCol({ ...col, [k]: e.target.value }); invalidar(); }} placeholder="—" />
    </label>
  );

  return (
    <Modal titulo={`Cargar lista · ${proveedor.razon_social}`} subtitulo="Pegá la lista en texto o elegí un .txt / .csv. Primero se simula; nada se escribe hasta Aplicar." onCerrar={onCerrar} ancho="max-w-7xl">
      <div className="space-y-3">
        {/* Archivos ya escaneados en Drive: se cargan sin subir nada */}
        <div className="rounded-lg border border-line p-3">
          <p className={etiqueta}>Archivos en Drive · Listas de {proveedor.razon_social}</p>
          {avisoDrive && <p className="text-sm text-muted">{avisoDrive}</p>}
          {archivosDrive.length > 0 ? (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <select className={inputCls + " max-w-xl"} defaultValue=""
                aria-label="Elegir archivo de lista desde Drive"
                onChange={(e) => {
                  const a = archivosDrive.find((x) => x.id === e.target.value);
                  if (!a?.contenido) return;
                  setTexto(a.contenido); setRes(null); setVinculos({});
                  setNombre(a.nombre.replace(/\.(pdf)?Ocr\.csv$/i, "").replace(/\.csv$/i, ""));
                }}>
                <option value="">Elegí un archivo escaneado…</option>
                {archivosDrive.map((a) => (
                  <option key={a.id} value={a.id} disabled={!a.contenido}>
                    {a.nombre}{a.modificado ? ` · ${new Date(a.modificado).toLocaleDateString("es-AR")}` : ""}{a.contenido ? "" : " (sin leer)"}
                  </option>
                ))}
              </select>
              <span className="text-xs text-muted">Al elegirlo se carga abajo y se simula igual que si lo pegaras.</span>
            </div>
          ) : null}
          <p className="mt-2 text-xs text-muted">
            Si la web no puede leer Drive, elegí acá el CSV que dejó el OCR en tu carpeta local:
            <code className="mx-1">Comprobantes Recibidos / Proveedores / {proveedor.razon_social} / Listas / *.pdfOcr.csv</code>
          </p>
          <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-md border border-accent bg-accent px-4 py-2 text-sm font-semibold text-accent-fg hover:opacity-90">
            📄 Elegir el CSV escaneado
            <input type="file" accept=".csv,.txt,text/csv,text/plain" className="hidden" onChange={(e) => leerArchivo(e.target.files?.[0])} />
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="sm:col-span-2"><span className={etiqueta}>Nombre de la lista</span><input className={inputCls} value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>
          <label><span className={etiqueta}>Fecha de la lista</span><input type="date" className={inputCls} value={fecha} onChange={(e) => setFecha(e.target.value)} /></label>
          <div className="flex flex-wrap items-center gap-2 text-sm sm:col-span-3">
            <span>La lista trae precios con IVA incluido:</span>
            <select className={inputCls + " max-w-[90px]"} value={conIva ? "si" : "no"} onChange={(e) => { setConIva(e.target.value === "si"); setRes(null); }}>
              <option value="no">No</option><option value="si">Sí</option>
            </select>
            {conIva && (
              <select className={inputCls + " max-w-[110px]"} aria-label="Alícuota del IVA incluido" value={ivaLista} onChange={(e) => { setIvaLista(e.target.value); setRes(null); }}>
                {ALICUOTAS_IVA.map((a) => <option key={a} value={a}>{String(a).replace(".", ",")}%</option>)}
              </select>
            )}
            <span className="text-xs text-muted">{conIva ? `El costo base es precio ÷ (1 + IVA de cada producto; ${ivaLista.replace(".", ",")}% si no tiene uno propio).` : "El costo base es el precio de la lista."}</span>
          </div>
        </div>
        <div className="rounded-lg border border-line p-3">
          <p className={etiqueta}>Datos de la lista de {proveedor.razon_social}</p>
          <p className="mb-2 text-xs text-muted">{datosInfo}</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {CAMPOS.map(([k, t]) => (
              <label key={k}><span className={etiqueta}>{t}</span>
                <input className={inputCls} inputMode="decimal" value={cond[k]} placeholder="el de cada producto"
                  onChange={(e) => { setCond({ ...cond, [k]: e.target.value }); setRes(null); setConfirmadas(new Set()); }} />
              </label>
            ))}
            <button type="button" onClick={guardarDatos} disabled={busy} className={btn + " self-end"}>Guardar datos</button>
          </div>
          <p className="mt-2 text-xs text-muted">Vacío = se usa el dato de cada producto. Un producto con IVA propio (por ejemplo 10,5%) lo conserva; se puede corregir en su fila. Los datos y las columnas también se guardan al aplicar o cargar la lista.</p>
        </div>
        <textarea rows={8} className={inputCls + " font-mono text-xs"} value={texto} onChange={(e) => { setTexto(e.target.value); setRes(null); setVinculos({}); }}
          placeholder={"Cat Chow Adulto Carne 15kg;45000\nDog Chow Cachorro 21kg;52300,50"} />
        <div className="flex flex-wrap items-end gap-3">
          <label><span className={etiqueta}>Separador</span>
            <select className={inputCls} value={sep} onChange={(e) => { setSep(e.target.value); invalidar(); }}>{SEPARADORES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
          </label>
          <label className="flex items-center gap-2 text-sm pb-2"><input type="checkbox" className="accent-accent" checked={cab} onChange={(e) => { setCab(e.target.checked); invalidar(); }} />La primera fila es cabecera</label>
        </div>
        <div>
          {texto.trim() && (sep === "auto" ? detectar(texto) : sep) === "lineas" && (
            <p className="mb-2 text-sm font-semibold text-accent">Lista sin columnas: de cada línea se toma el código, la descripción y el precio del final. Las columnas de abajo no se usan; las líneas sin precio se omiten.</p>
          )}
          <p className="text-xs text-muted mb-1">Columnas: número (1 = primera), letra (A) o el nombre de la cabecera.</p>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
            {campoCol("descripcion", "Descripción")}{campoCol("precio", "Precio")}{campoCol("codigo", "Código (opcional)")}{campoCol("descuento", "Descuento % (opcional)")}
          </div>
        </div>
        {error && <Aviso>{error}</Aviso>}
        {aviso && <Aviso>{aviso}</Aviso>}

        {res && (
          <>
            <Aviso ok>{res.estado === "simulado" ? "Simulación" : "Aplicado"}: {Object.entries(res.resumen).map(([k, n]) => `${n} ${ESTADOS[k] ?? k}`).join(" · ")}</Aviso>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(VISTAS) as Vista[]).map((v) => (
                <button key={v} onClick={() => setVista(v)} className={btn + " text-xs py-1" + (vista === v ? " ring-1 ring-accent" : "")}>
                  {VISTAS[v]} ({contar(res.filas, v)})
                </button>
              ))}
            </div>
            <div className="max-h-[55vh] overflow-auto rounded-md border border-line">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-hover"><tr>
                  {["Aplicar", "Fila", "Descripción en la lista", "Producto", "IVA", "Costo", "Público", "Estado"].map((h) => <th key={h} className="px-2 py-1.5 text-left font-semibold text-muted">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-line">
                  {res.filas.filter((f) => vista === "todas" || grupoDe(f) === vista).map((f: FilaLista) => (
                    <tr key={f.fila} title={f.detalle}>
                      <td className="px-2 py-1 text-center">
                        {tildable(f) && res.estado === "simulado" ? (
                          <input type="checkbox" className="accent-accent" disabled={busy} checked={confirmadas.has(f.fila)} aria-label={`Aplicar la fila ${f.fila}`}
                            onChange={(e) => setConfirmadas((c) => { const n = new Set(c); if (e.target.checked) n.add(f.fila); else n.delete(f.fila); return n; })} />
                        ) : f.estado === "aplicar" ? "✓" : ""}
                      </td>
                      <td className="px-2 py-1 text-muted">{f.fila}</td>
                      <td className="px-2 py-1">{f.descripcion}</td>
                      <td className="px-2 py-1 min-w-48">
                        {f.estado === "sugerida" || f.estado === "sin_vincular" || cambiando === f.fila ? (
                          <div className="flex items-center gap-1">
                          {f.estado === "sugerida" && f.sugerencias?.[0] && (
                            <button disabled={busy} onClick={() => elegir(f, f.sugerencias![0].id_producto)} className={btn + " text-xs py-1 whitespace-nowrap"}>
                              Confirmar
                            </button>
                          )}
                          <BuscarProducto
                            sugeridas={f.sugerencias ?? []}
                            catalogo={catalogo}
                            valorActual={vinculos[f.fila] ?? f.id_producto ?? undefined}
                            disabled={busy}
                            onElegir={(id) => elegir(f, id)}
                          />
                          </div>
                        ) : (
                          <>
                            {f.producto ?? "—"}{f.vinculo === "codigo_comprobante" ? " (por código)" : ""}{f.vinculo === "manual" ? " (a mano)" : ""}{f.vinculo === "guardado" ? " (guardado)" : ""}
                            {f.descripcion && res.estado === "simulado" && (
                              <button disabled={busy} className="ml-2 text-accent underline disabled:opacity-40"
                                onClick={async () => {
                                  setCambiando(f.fila);
                                  if (!catalogo.length) {
                                    const r = await traerTodo<{ id_producto: number; nombre: string }>((a, b) => supabaseBrowser().from("productos").select("id_producto,nombre").eq("estado", "ACTIVO").order("id_producto").range(a, b));
                                    setCatalogo(r.data ?? []);
                                  }
                                }}>Cambiar</button>
                            )}
                          </>
                        )}
                      </td>
                      <td className="px-2 py-1">
                        {f.iva_pct != null && res.estado === "simulado" ? (
                          <select className={inputCls + " py-1 text-xs"} disabled={busy} value={String(f.iva_pct)} aria-label={`IVA de la fila ${f.fila}`}
                            onChange={(e) => { const nuevo = { ...ivaFilas, [f.fila]: Number(e.target.value) }; setIvaFilas(nuevo); enviar(vinculos, false, f.fila, nuevo); }}>
                            {[...new Set([0, ...ALICUOTAS_IVA, f.iva_pct])].sort((x, y) => x - y).map((v) => <option key={v} value={v}>{String(v).replace(".", ",")}%</option>)}
                          </select>
                        ) : f.iva_pct != null ? `${f.iva_pct}%` : "—"}
                      </td>
                      <td className="px-2 py-1 whitespace-nowrap">{f.costo_nuevo != null ? `${money(f.costo_anterior ?? 0)} → ${money(f.costo_nuevo)}` : "—"}</td>
                      <td className="px-2 py-1 whitespace-nowrap">{f.precio_publico_nuevo != null ? `${money(f.precio_publico_anterior ?? 0)} → ${money(f.precio_publico_nuevo)}` : "—"}</td>
                      <td className="px-2 py-1 whitespace-nowrap">{ESTADOS[f.estado] ?? f.estado}{f.estado !== "aplicar" && f.estado !== "aplicado" ? <span className="block text-muted">{f.detalle}</span> : null}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {res.filas.some((f) => f.estado === "sugerida" || f.estado === "sin_vincular") && (
              <p className="text-xs text-muted">Sugeridas: son parecidas, no iguales. Confirmá la sugerencia o elegí otro producto. Cada vínculo queda guardado al elegirlo y la próxima lista lo toma sola.</p>
            )}
          </>
        )}

        <div className="flex gap-2">
          <button onClick={onCerrar} className={btn + " flex-1"}>Cerrar</button>
          <button onClick={() => enviar()} disabled={!texto.trim() || busy} className={btn + " flex-1"}>{busy ? "Procesando…" : "Simular"}</button>
          <button onClick={() => enviar(vinculos, true)} disabled={!texto.trim() || busy} className={btn + " flex-1"}
            title="Deja la lista cargada con sus productos y la comparación; no cambia costos ni precios">Cargar lista (pendiente de confirmar)</button>
          <button onClick={aplicar} disabled={!res || res.estado !== "simulado" || !aAplicar || busy} className={btnPrimary + " flex-1"}>
            {avance || `Aplicar ${aAplicar ? `(${aAplicar})` : ""}`}
          </button>
        </div>
      </div>
    </Modal>
  );
}
