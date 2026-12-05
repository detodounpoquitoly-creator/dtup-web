// Descarga las imágenes de los productos DTup (URLs externas en productos.imagen_url)
// a una carpeta local reutilizable (imagenes-productos/), las sube al bucket público
// "productos" de Supabase Storage y, en un paso separado y explícito, actualiza
// productos.imagen_url a la URL propia. La URL original queda en el manifiesto
// (y en productos.imagen_url_opcion) para poder revertir.
//
// Sin dependencias npm: usa fetch (Node >= 18) y la API REST de Supabase.
// Claves: lee .env.local (o la ruta de ENV_FILE) sin imprimir valores.
//   NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (o ANON/PUBLISHABLE solo para leer)
//
// Uso:
//   node scripts/descargar-imagenes-productos.mjs --pilot=20     descarga de prueba (local)
//   node scripts/descargar-imagenes-productos.mjs                descarga todas las distintas
//   node scripts/descargar-imagenes-productos.mjs --upload       sube las descargadas al bucket
//   node scripts/descargar-imagenes-productos.mjs --update-db    actualiza BD (tras --upload)
//   --dry-run        con --update-db: solo cuenta cuántos actualizaría
//   --force          re-descarga aunque ya esté en el manifiesto
//   --optimizar      si hay sharp instalado, convierte a WebP máx 800px (si no, conserva el original)
//   --concurrency=N  descargas simultáneas (defecto 5)
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const CARPETA = join(RAIZ, "imagenes-productos");
const MANIFIESTO = join(CARPETA, "manifest.json");
const BUCKET = "productos";

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const val = (n, d) => {
  const a = args.find((x) => x.startsWith(`--${n}=`));
  return a ? Number(a.split("=")[1]) : d;
};
const LIMIT = val("pilot", val("limit", Infinity));
const CONCURRENCIA = Math.max(1, val("concurrency", 5));
const SOLO_UPLOAD = flag("upload");
const SOLO_UPDATE = flag("update-db");
const DRY_RUN = flag("dry-run");
const FORCE = flag("force");

// ---------- env (sin imprimir valores) ----------
function cargarEnv() {
  const candidatas = [process.env.ENV_FILE, join(RAIZ, ".env.local")].filter(Boolean);
  for (const ruta of candidatas) {
    if (!existsSync(ruta)) continue;
    const env = {};
    for (const linea of readFileSync(ruta, "utf8").split(/\r?\n/)) {
      const m = linea.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
    return { ...env, ...process.env };
  }
  return { ...process.env };
}
const env = cargarEnv();
const SUPABASE_URL = (env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY || "";
const ANON_KEY = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
const KEY_LECTURA = SERVICE_KEY || ANON_KEY;
if (!SUPABASE_URL || !KEY_LECTURA) {
  console.error("Falta NEXT_PUBLIC_SUPABASE_URL o una clave en .env.local (o ENV_FILE).");
  process.exit(1);
}
const headersApi = (key) => ({ apikey: key, Authorization: `Bearer ${key}` });

// ---------- manifiesto ----------
function leerManifiesto() {
  if (!existsSync(MANIFIESTO)) return { generado_en: null, entradas: [] };
  try { return JSON.parse(readFileSync(MANIFIESTO, "utf8")); }
  catch { return { generado_en: null, entradas: [] }; }
}
function guardarManifiesto(m) {
  mkdirSync(CARPETA, { recursive: true });
  m.generado_en = new Date().toISOString();
  m.entradas.sort((a, b) => (a.productos[0]?.id_producto ?? 0) - (b.productos[0]?.id_producto ?? 0));
  const tmp = `${MANIFIESTO}.tmp`;
  writeFileSync(tmp, JSON.stringify(m, null, 2));
  renameSync(tmp, MANIFIESTO);
}

// ---------- productos desde PostgREST ----------
async function traerProductos() {
  const salida = [];
  for (let offset = 0; ; offset += 1000) {
    const url = `${SUPABASE_URL}/rest/v1/productos?select=id_producto,nombre,marca,imagen_url` +
      `&imagen_url=not.is.null&order=id_producto.asc&limit=1000&offset=${offset}`;
    const resp = await fetch(url, { headers: headersApi(KEY_LECTURA) });
    if (!resp.ok) throw new Error(`Leer productos (${resp.status}): ${await resp.text()}`);
    const filas = await resp.json();
    salida.push(...filas);
    if (filas.length < 1000) break;
  }
  return salida.filter((p) => (p.imagen_url || "").trim() !== "");
}

// ---------- descarga ----------
const UA = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept: "image/avif,image/webp,image/*,*/*;q=0.8",
  "Accept-Language": "es-AR,es;q=0.9",
};
function sniff(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return ["jpg", "image/jpeg"];
  if (buf.length >= 8 && buf.toString("ascii", 1, 4) === "PNG") return ["png", "image/png"];
  if (buf.length >= 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return ["webp", "image/webp"];
  if (buf.length >= 6 && /^GIF8/.test(buf.toString("ascii", 0, 6))) return ["gif", "image/gif"];
  if (buf.length >= 12 && buf.toString("ascii", 4, 8) === "ftyp" && /avif|avis|mif1|mif2|heic|heix/i.test(buf.toString("ascii", 8, 12))) return ["avif", "image/avif"];
  const texto = buf.toString("utf8", 0, Math.min(buf.length, 512)).trimStart();
  if (texto.startsWith("<svg") || texto.startsWith("<?xml")) return ["svg", "image/svg+xml"];
  return null;
}
async function descargarUna(url) {
  let intentoUrl;
  try { intentoUrl = new URL(url).href; } catch { intentoUrl = encodeURI(url); }
  let ultimoError = "";
  for (let intento = 1; intento <= 3; intento++) {
    try {
      const resp = await fetch(intentoUrl, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(20000) });
      if (!resp.ok) { ultimoError = `HTTP ${resp.status}`; }
      else {
        const buf = Buffer.from(await resp.arrayBuffer());
        const tipo = sniff(buf);
        if (!tipo) ultimoError = `no es imagen (${buf.length} bytes, content-type ${resp.headers.get("content-type") || "?"})`;
        else if (buf.length < 500) ultimoError = `imagen sospechosa: ${buf.length} bytes`;
        else if (buf.length > 8 * 1024 * 1024) ultimoError = `imagen demasiado grande: ${buf.length} bytes`;
        else return { buf, ext: tipo[0], contentType: tipo[1], estadoHttp: resp.status };
      }
    } catch (e) { ultimoError = e instanceof Error ? e.message : String(e); }
    await new Promise((r) => setTimeout(r, 400 * intento));
  }
  return { error: ultimoError };
}

let sharp = null;
if (flag("optimizar")) {
  try { sharp = (await import("sharp")).default; console.log("sharp: disponible, se convierte a WebP máx 800px."); }
  catch { console.log("sharp: no instalado; se conservan los archivos originales."); }
}

// ---------- modos ----------
const manifest = leerManifiesto();
const porUrl = new Map(manifest.entradas.map((e) => [e.url_original, e]));

if (SOLO_UPLOAD || SOLO_UPDATE) {
  if (!SERVICE_KEY) { console.error("Subir/actualizar requiere SUPABASE_SERVICE_ROLE_KEY en .env.local."); process.exit(1); }
}
if (SOLO_UPLOAD) {
  // Asegurar bucket (la migración 20261205 ya lo crea con políticas; esto es solo respaldo).
  const tiene = await fetch(`${SUPABASE_URL}/storage/v1/bucket/${BUCKET}`, { headers: headersApi(SERVICE_KEY) });
  if (!tiene.ok) {
    const crear = await fetch(`${SUPABASE_URL}/storage/v1/bucket`, {
      method: "POST", headers: { ...headersApi(SERVICE_KEY), "Content-Type": "application/json" },
      body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true }),
    });
    if (!crear.ok) console.error(`Aviso: no se pudo crear/ver el bucket (${crear.status}). ¿Aplicaste la migración?`);
  }
  let ok = 0, fallidas = 0;
  for (const e of manifest.entradas) {
    if (e.estado !== "ok" || !e.archivo) continue;
    const rutaLocal = join(CARPETA, e.archivo);
    if (!existsSync(rutaLocal)) { e.estado = "error"; e.detalle = "archivo local ausente al subir"; fallidas++; continue; }
    try {
      const resp = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${e.archivo}`, {
        method: "POST",
        headers: { ...headersApi(SERVICE_KEY), "Content-Type": e.content_type || "application/octet-stream", "x-upsert": "true" },
        body: readFileSync(rutaLocal),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${await resp.text()}`);
      e.bucket_url = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${e.archivo}`;
      ok++;
    } catch (err) { e.detalle = `subida: ${err instanceof Error ? err.message : err}`; fallidas++; }
    if ((ok + fallidas) % 100 === 0) guardarManifiesto(manifest);
  }
  guardarManifiesto(manifest);
  console.log(`Subida al bucket "${BUCKET}": ${ok} ok, ${fallidas} fallidas.`);
}
// (la actualización de BD sigue abajo, compartida)

if (!SOLO_UPLOAD && !SOLO_UPDATE) {
  const productos = await traerProductos();
  const grupos = new Map();
  for (const p of productos) {
    const u = p.imagen_url.trim();
    if (!grupos.has(u)) grupos.set(u, []);
    grupos.get(u).push(p);
  }
  const distintas = [...grupos.entries()]
    .map(([url, ps]) => ({ url, ps }))
    .sort((a, b) => a.ps[0].id_producto - b.ps[0].id_producto)
    .slice(0, LIMIT);
  console.log(`Productos con imagen: ${productos.length} · URLs distintas: ${grupos.size} · a procesar ahora: ${distintas.length}`);

  mkdirSync(CARPETA, { recursive: true });
  let okNuevas = 0, omitidas = 0, errores = 0, bytesNuevos = 0, hechas = 0;
  const pendientes = [];
  for (const g of distintas) {
    const previa = porUrl.get(g.url);
    // refrescar productos conocidos (los ids pueden haber cambiado)
    const info = g.ps.map((p) => ({ id_producto: p.id_producto, nombre: p.nombre, marca: p.marca }));
    if (!FORCE && previa?.estado === "ok" && previa.archivo && existsSync(join(CARPETA, previa.archivo))) {
      previa.productos = info; omitidas++; hechas++;
    } else pendientes.push({ ...g, info });
  }
  let idx = 0;
  async function worker() {
    while (idx < pendientes.length) {
      const g = pendientes[idx++];
      const r = await descargarUna(g.url);
      let entrada = porUrl.get(g.url) || { url_original: g.url };
      entrada.productos = g.info;
      delete entrada.rawUrl;
      if (r.error) {
        entrada = { ...entrada, estado: "error", detalle: r.error, archivo: null };
        errores++;
      } else {
        let buf = r.buf, ext = r.ext, ct = r.contentType, ancho = null, alto = null;
        if (sharp && ext !== "svg" && ext !== "gif") {
          try {
            const salida = await sharp(buf).rotate().resize({ width: 800, height: 800, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
            buf = salida.data; ancho = salida.info.width; alto = salida.info.height; ext = "webp"; ct = "image/webp";
          } catch { /* conservar original */ }
        }
        const sha256 = createHash("sha256").update(buf).digest("hex");
        const archivo = `${sha256.slice(0, 16)}.${ext}`;
        const ruta = join(CARPETA, archivo);
        if (!existsSync(ruta)) { writeFileSync(ruta, buf); bytesNuevos += buf.length; }
        entrada = {
          ...entrada, estado: "ok", detalle: null, archivo, sha256, bytes: buf.length,
          content_type: ct, ancho, alto, http_status: r.estadoHttp,
        };
        okNuevas++;
      }
      porUrl.set(g.url, entrada);
      manifest.entradas = [...porUrl.values()];
      hechas++;
      if (hechas % 50 === 0) { guardarManifiesto(manifest); console.log(`... ${hechas}/${distintas.length}`); }
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCIA, Math.max(1, pendientes.length)) }, worker));
  guardarManifiesto(manifest);

  const oks = manifest.entradas.filter((e) => e.estado === "ok");
  const archivosUnicos = new Set(oks.map((e) => e.archivo));
  let bytesLocal = 0;
  for (const a of archivosUnicos) { const p = join(CARPETA, a); if (existsSync(p)) bytesLocal += readFileSync(p).length; }
  console.log(`Resumen descarga: nuevas ok ${okNuevas} · ya estaban ${omitidas} · errores ${errores}` +
    ` · archivos únicos locales ${archivosUnicos.size} (${(bytesLocal / 1048576).toFixed(1)} MB)` +
    ` · bytes nuevos ${(bytesNuevos / 1048576).toFixed(1)} MB`);
} else if (SOLO_UPDATE) {
  let actualizados = 0, sinSubir = 0, filasTocadas = 0;
  const listas = manifest.entradas.filter((e) => e.estado === "ok");
  for (const e of listas) {
    if (!e.bucket_url) { sinSubir++; continue; }
    const ids = e.productos.map((p) => p.id_producto);
    if (DRY_RUN) { actualizados++; filasTocadas += ids.length; continue; }
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/productos?id_producto=in.(${ids.join(",")})`, {
      method: "PATCH",
      headers: { ...headersApi(SERVICE_KEY), "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify({ imagen_url: e.bucket_url, imagen_url_opcion: e.url_original }),
    });
    if (!resp.ok) { console.error(`Update fallido (${e.archivo}): ${resp.status} ${await resp.text()}`); continue; }
    const filas = await resp.json();
    if (filas.length) { e.actualizado_db = true; actualizados++; filasTocadas += filas.length; }
  }
  if (!DRY_RUN) guardarManifiesto(manifest);
  console.log(`${DRY_RUN ? "Simulación" : "Actualización BD"}: ${actualizados} URLs · ${filasTocadas} productos` +
    (sinSubir ? ` · ${sinSubir} sin subir en --upload todavía` : ""));
}
