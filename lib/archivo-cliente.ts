// Preparación de archivos antes de subirlos desde el navegador. Vercel corta los pedidos de más de ~4,5 MB:
// las fotos se achican y lo que sigue siendo grande se sube directo al almacenamiento con una URL firmada.
import { supabaseBrowser } from "@/lib/supabase/client";

export const TOPE_PEDIDO = 4_000_000;
const LADO_MAX = 2400; // alcanza para leer una hoja con letra chica

export const esTexto = (f: File) => /\.(csv|txt)$/i.test(f.name) || f.type === "text/csv" || f.type === "text/plain";

// Los CSV de Excel suelen venir en ANSI: si UTF-8 deja caracteres rotos, se lee como Windows-1252.
export async function leerTexto(f: File): Promise<string> {
  const bytes = await f.arrayBuffer();
  const utf8 = new TextDecoder("utf-8").decode(bytes);
  return (utf8.includes("�") ? new TextDecoder("windows-1252").decode(bytes) : utf8).replace(/^﻿/, "");
}

export async function achicarImagen(f: File): Promise<File> {
  if (!f.type.startsWith("image/") || f.size <= 1_500_000) return f;
  try {
    const img = await createImageBitmap(f);
    const escala = Math.min(1, LADO_MAX / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * escala); c.height = Math.round(img.height * escala);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    img.close();
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.85));
    if (!blob || blob.size >= f.size) return f;
    return new File([blob], f.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return f; // el navegador no puede abrir ese formato: se sube como vino
  }
}

// Sube directo al bucket privado y devuelve la ruta del objeto.
export async function subirDirecto(f: File, destino: "comprobante" | "lista"): Promise<string> {
  const r = await fetch("/api/admin/comprobantes/subida-firmada", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tipo: f.type, peso: f.size, destino }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? `No se pudo preparar la subida (error ${r.status})`);
  const up = await supabaseBrowser().storage.from("comprobantes").uploadToSignedUrl(j.path, j.token, f, { contentType: f.type });
  if (up.error) throw new Error(up.error.message);
  return j.path as string;
}
