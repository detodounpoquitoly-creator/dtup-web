// Listas sin columnas: una línea por producto, "CÓDIGO descripción $ precio" (Vigil, Zamparo, Erre…).
// Se convierten a "descripción<TAB>precio<TAB>código" para que el precio NUNCA quede dentro del nombre:
// el vínculo guardado tiene que reconocer la fila aunque el precio cambie.

// El precio es lo que sigue al último "$"; sin "$", un número final con miles o decimales (un entero suelto puede ser una medida).
const CON_PESOS = /^(.*)\$\s*(\d[\d.,\s]*?)\s*(?:["';,|]\s*)*$/;
const SIN_PESOS = /^(.*\S)\s+(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+,\d{1,2})$/;
// Código al principio: letras opcionales y números ("M2", "A-100", "00123"), seguido de la descripción.
const CODIGO = /^([A-Za-z]{0,4}[-.]?\d{1,8})\s+(?=\S*[A-Za-zÁÉÍÓÚÑáéíóúñ]{2})(.+)$/;

export function leerLinea(linea: string): { codigo: string; descripcion: string; precio: string } | null {
  const l = linea.trim().replace(/^"(.*)"$/, "$1");
  const m = l.match(CON_PESOS) ?? l.match(SIN_PESOS);
  if (!m) return null;
  // El OCR parte los miles con un TAB o espacio ("24\t420.00" = 24.420,00): se juntan.
  const precio = m[2].replace(/\s+/g, "");
  let descripcion = m[1].replace(/\s+/g, " ").replace(/[\s;|,"-]+$/, "").trim();
  let codigo = "";
  const c = descripcion.match(CODIGO);
  if (c) { codigo = c[1]; descripcion = c[2].trim(); }
  return /[A-Za-zÁÉÍÓÚÑáéíóúñ]{2}/.test(descripcion) ? { codigo, descripcion, precio } : null;
}

// Los títulos y las líneas sin precio se omiten.
export const lineasATabla = (texto: string) =>
  texto.split(/\r?\n/).map(leerLinea).filter((x) => x !== null)
    .map((x) => `${x.descripcion}\t${x.precio}\t${x.codigo}`).join("\n");

// ¿Es una lista por líneas? La mayoría termina en "$ precio" y no trae columnas separadas por ";" o "|".
export function pareceLineas(texto: string): boolean {
  const l = texto.split(/\r?\n/).filter((x) => x.trim()).slice(0, 60);
  const conPrecio = l.filter((x) => /\$\s*\d[\d.,\s]*"?\s*$/.test(x) && !/[;|]/.test(x));
  return l.length > 0 && conPrecio.length / l.length >= 0.5;
}
