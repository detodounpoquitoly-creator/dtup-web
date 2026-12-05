"use client";
import { useEffect, useRef, useState } from "react";
import { Barcode, Camera, Mic, Search, X } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";

// Depósito (boceto de Ly): buscar un paquete por código de barras (pistola), voz, cámara o escribiendo,
// elegirlo y restar stock con motivo FRACCIONADO. Solo resta: no suma a los hijos.
// Todo gratis y en el navegador: BarcodeDetector para la cámara y SpeechRecognition para el dictado.

type Producto = {
  id_producto: number; nombre: string; codigo_interno: string; codigo_ean: string | null;
  stock_actual: number; cantidad_fraccion: number | null; tipo_fraccion: string | null;
};

const CAMPOS = "id_producto,nombre,codigo_interno,codigo_ean,stock_actual,cantidad_fraccion,tipo_fraccion";
const FORMATOS = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "qr_code"];
// El código va dentro de un filtro .or(): solo caracteres seguros.
const codigoValido = (c: string) => /^[A-Za-z0-9._-]{1,50}$/.test(c);
const aProducto = (x: Record<string, unknown>): Producto => ({
  id_producto: Number(x.id_producto), nombre: String(x.nombre), codigo_interno: String(x.codigo_interno ?? ""),
  codigo_ean: x.codigo_ean ? String(x.codigo_ean) : null, stock_actual: Number(x.stock_actual ?? 0),
  cantidad_fraccion: x.cantidad_fraccion == null ? null : Number(x.cantidad_fraccion),
  tipo_fraccion: x.tipo_fraccion ? String(x.tipo_fraccion) : null,
});

type Reconocedor = { lang: string; interimResults: boolean; maxAlternatives: number; start: () => void; stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null };

export default function Deposito() {
  const [texto, setTexto] = useState("");
  const [lista, setLista] = useState<Producto[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [elegido, setElegido] = useState<Producto | null>(null);
  const [cantidad, setCantidad] = useState("1");
  // Motivo: FRACCIONADO (resta) o PEDIDO (pedido web vigente = solo se anota; si no es web, resta).
  const [motivo, setMotivo] = useState<"fraccionado" | "pedido">("fraccionado");
  const [nroPedido, setNroPedido] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [msg, setMsg] = useState("");
  const [camara, setCamara] = useState(false);
  const [escuchando, setEscuchando] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const recRef = useRef<Reconocedor | null>(null);
  const [soporte] = useState(() => typeof window === "undefined" ? { cam: false, voz: false } : {
    cam: "BarcodeDetector" in window,
    voz: "SpeechRecognition" in window || "webkitSpeechRecognition" in window,
  });

  async function buscar(raw: string) {
    const t = raw.trim();
    setMsg(""); setElegido(null);
    if (!t) { setLista([]); return; }
    setBuscando(true);
    const sb = supabaseBrowser();
    let encontrados: Producto[] = [];
    // 1) Código exacto (pistola o cámara).
    if (codigoValido(t)) {
      const r = await sb.from("productos").select(CAMPOS).eq("estado", "ACTIVO").or(`codigo_ean.eq.${t},codigo_interno.eq.${t}`).limit(5);
      encontrados = (r.data ?? []).map(aProducto);
    }
    // 2) Por nombre: todas las palabras, en cualquier orden. Solo paquetes (no los hijos fraccionados).
    if (!encontrados.length) {
      const palabras = t.replace(/[%_,()*\\]/g, " ").split(/\s+/).filter(Boolean).slice(0, 5);
      let q = sb.from("productos").select(CAMPOS).eq("estado", "ACTIVO").eq("es_fraccion", false);
      for (const w of palabras) q = q.ilike("nombre", `%${w}%`);
      const r = await q.order("nombre").limit(30);
      if (r.error) setMsg("No se pudo buscar.");
      encontrados = (r.data ?? []).map(aProducto);
    }
    setLista(encontrados);
    if (encontrados.length === 1) elegir(encontrados[0]);
    if (!encontrados.length) setMsg(`Sin resultados para "${t}".`);
    setBuscando(false);
  }

  function elegir(p: Producto) {
    setElegido(p); setCantidad("1"); setMsg("");
  }

  async function restar() {
    if (!elegido) return;
    const n = Number(cantidad.replace(",", "."));
    if (!Number.isFinite(n) || n <= 0) { setMsg("Poné una cantidad mayor a 0."); return; }
    if (motivo === "fraccionado" && n > elegido.stock_actual) { setMsg(`No alcanza: hay ${elegido.stock_actual}.`); return; }
    const nro = nroPedido.trim();
    if (motivo === "pedido" && !nro) { setMsg("Poné el número de pedido."); return; }
    setGuardando(true); setMsg("");
    const sb = supabaseBrowser();
    const r = motivo === "pedido"
      ? await sb.rpc("deposito_pedido", { p_nro: nro, p_id_producto: elegido.id_producto, p_cantidad: n })
      : await sb.rpc("restar_stock_fraccionado", { p_id_producto: elegido.id_producto, p_cantidad: n, p_nota: "Depósito: fraccionado" });
    setGuardando(false);
    if (r.error) {
      const falta = r.error.code === "PGRST202" || /restar_stock_fraccionado|deposito_pedido/.test(r.error.message);
      setMsg(falta ? "Falta correr la migración 20261205_restar_stock_fraccionado.sql en Supabase." : r.error.message);
      return;
    }
    let nuevo: number;
    if (motivo === "pedido") {
      const d = r.data as { accion: string; stock: number };
      nuevo = Number(d.stock);
      setMsg(d.accion === "marcado"
        ? `Pedido web ${nro}: anotado como preparado. No se restó stock (ya lo restó el pedido).`
        : `Pedido ${nro}: se restó ${n}. ${elegido.nombre} quedó en ${nuevo}.`);
    } else {
      nuevo = Number(r.data);
      setMsg(`Listo: ${elegido.nombre} quedó en ${nuevo}.`);
    }
    const act = { ...elegido, stock_actual: nuevo };
    setElegido(act);
    setLista((l) => l.map((x) => (x.id_producto === act.id_producto ? act : x)));
  }

  // Dictado del navegador (gratis). Al terminar, busca lo que se dijo.
  function grabar() {
    if (escuchando) { recRef.current?.stop(); return; }
    const W = window as unknown as { SpeechRecognition?: new () => Reconocedor; webkitSpeechRecognition?: new () => Reconocedor };
    const C = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!C) { setMsg("Este navegador no permite dictar. Probá con Chrome."); return; }
    const rec = new C();
    rec.lang = "es-AR"; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onresult = (e) => { const dicho = e.results[0]?.[0]?.transcript ?? ""; setTexto(dicho); void buscar(dicho); };
    rec.onerror = () => setMsg("No se entendió o no hay permiso de micrófono.");
    rec.onend = () => setEscuchando(false);
    recRef.current = rec;
    setEscuchando(true); setMsg("");
    rec.start();
  }

  // Cámara: solo mientras está abierta.
  useEffect(() => {
    if (!camara) return;
    let activo = true; let timer: number | undefined; let stream: MediaStream | null = null;
    const Det = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
    (async () => {
      if (!Det) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } } });
        if (!activo) { stream.getTracks().forEach((t) => t.stop()); return; }
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
        const det = new Det({ formats: FORMATOS });
        timer = window.setInterval(async () => {
          if (!videoRef.current) return;
          try {
            const r = await det.detect(videoRef.current);
            if (r.length) { const c = r[0].rawValue; setTexto(c); setCamara(false); void buscar(c); }
          } catch { /* cuadro sin datos */ }
        }, 400);
      } catch { setMsg("No se pudo abrir la cámara."); setCamara(false); }
    })();
    return () => { activo = false; if (timer) window.clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camara]);

  const boton = "flex flex-col items-center justify-center gap-1 rounded-lg border border-line bg-panel px-2 py-4 text-xs font-semibold hover:bg-hover disabled:opacity-40";

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <form className="flex items-center gap-2 rounded-lg border-2 border-fg px-4 py-2" onSubmit={(e) => { e.preventDefault(); void buscar(texto); }}>
        <h1 className="flex-1 text-xl font-bold tracking-wide">DEPÓSITO</h1>
        <button type="submit" disabled={buscando} className="flex items-center gap-1 rounded-lg border-2 border-fg px-3 py-1.5 text-sm font-bold hover:bg-hover disabled:opacity-40">
          <Search size={16} /> {buscando ? "Buscando…" : "BUSCAR"}
        </button>
      </form>

      <div className="grid grid-cols-3 gap-2">
        <button type="button" className={boton} onClick={() => { setTexto(""); inputRef.current?.focus(); setMsg("Pasá la pistola lectora por el código."); }}>
          <Barcode size={28} /> CÓDIGO BARRA
        </button>
        <button type="button" className={`${boton} ${escuchando ? "bg-fg text-panel" : ""}`} onClick={grabar} disabled={!soporte.voz}>
          <Mic size={28} /> {escuchando ? "ESCUCHANDO…" : "GRABAR"}
        </button>
        <button type="button" className={boton} onClick={() => setCamara((v) => !v)} disabled={!soporte.cam}>
          <Camera size={28} /> {camara ? "CERRAR" : "CÁMARA"}
        </button>
      </div>

      {camara && (
        <div className="relative overflow-hidden rounded-lg border border-line bg-black">
          <video ref={videoRef} muted playsInline className="aspect-video w-full object-cover" />
          <button type="button" onClick={() => setCamara(false)} className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white" aria-label="Cerrar cámara"><X size={18} /></button>
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); void buscar(texto); }}>
        <input
          ref={inputRef}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="ESCRIBIR… (nombre o código)"
          className="w-full rounded-lg border-2 border-line bg-panel px-4 py-4 text-center text-lg font-semibold"
          autoComplete="off"
          enterKeyHint="search"
        />
      </form>

      {msg && <p className="rounded-lg border border-line px-3 py-2 text-sm">{msg}</p>}

      {lista.length > 0 && (
        <ul className="divide-y divide-line rounded-lg border border-line">
          {lista.map((p) => (
            <li key={p.id_producto}>
              <button type="button" onClick={() => elegir(p)} className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-hover ${elegido?.id_producto === p.id_producto ? "bg-hover font-semibold" : ""}`}>
                <span>{p.nombre}{p.cantidad_fraccion ? <span className="text-muted"> · trae {p.cantidad_fraccion} {p.tipo_fraccion ?? ""}</span> : null}</span>
                <span className="shrink-0 text-muted">stock {p.stock_actual}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-3 rounded-lg border-2 border-fg p-4">
        <div className="grid grid-cols-2 gap-2">
          {(["fraccionado", "pedido"] as const).map((m) => (
            <button key={m} type="button" onClick={() => { setMotivo(m); setMsg(""); }}
              className={`rounded-lg border-2 px-2 py-2 text-sm font-bold ${motivo === m ? "border-fg bg-fg text-panel" : "border-line hover:bg-hover"}`}>
              {m === "fraccionado" ? "RESTAR PARA FRACCIONAR" : "#PEDIDO NRO."}
            </button>
          ))}
        </div>
        {motivo === "pedido" && (
          <input value={nroPedido} onChange={(e) => setNroPedido(e.target.value)} placeholder="Número de pedido" inputMode="numeric"
            className="w-full rounded-lg border border-line bg-panel px-3 py-2 text-center text-base" />
        )}
        {elegido ? (
          <>
            <p className="text-sm">{elegido.nombre} · stock actual <b>{elegido.stock_actual}</b></p>
            <div className="flex items-center gap-2">
              <label className="text-sm" htmlFor="cant">Restar</label>
              <input id="cant" inputMode="decimal" value={cantidad} onChange={(e) => setCantidad(e.target.value)} className="w-24 rounded-lg border border-line bg-panel px-3 py-2 text-center text-base" />
              <button type="button" onClick={restar} disabled={guardando || (motivo === "fraccionado" && elegido.stock_actual <= 0)} className="flex-1 rounded-lg bg-fg px-3 py-2 text-sm font-bold text-panel hover:opacity-90 disabled:opacity-40">
                {guardando ? "Guardando…" : motivo === "pedido" ? "Sacar para pedido" : "Restar · motivo FRACCIONADO"}
              </button>
            </div>
            {motivo === "fraccionado" && elegido.stock_actual <= 0 && <p className="text-sm text-muted">Sin stock: no se puede restar.</p>}
          </>
        ) : (
          <p className="text-sm text-muted">Buscá y tocá un producto de la lista.</p>
        )}
      </div>
    </div>
  );
}
