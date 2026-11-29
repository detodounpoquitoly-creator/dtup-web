// Listas sin columnas (lib/lista-lineas.ts). Sin base de datos.
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { REPO, caso, informar } from "./apoyo.mts";

const m: typeof import("../lib/lista-lineas") = await import(pathToFileURL(`${REPO}/lib/lista-lineas.ts`).href);

await caso("el precio nunca queda en la descripción: Vigil y Zamparo (TAB en los miles)", () => {
  assert.deepEqual(m.leerLinea("M2 Jeringa cucaracha 6 grs 14 $ 2.817"), { codigo: "M2", descripcion: "Jeringa cucaracha 6 grs 14", precio: "2.817" });
  assert.deepEqual(m.leerLinea("1045 ARENA SANITARIA 20 KG $ 24\t420.00"), { codigo: "1045", descripcion: "ARENA SANITARIA 20 KG", precio: "24420.00" });
});

await caso("al cambiar el precio la descripción es la misma", () => {
  assert.equal(m.leerLinea("M2 Jeringa cucaracha 6 grs 14 $ 3.100")!.descripcion, m.leerLinea("M2 Jeringa cucaracha 6 grs 14 $ 2.817")!.descripcion);
});

await caso("sin $: solo un número con miles o decimales es precio; títulos y medidas se omiten", () => {
  assert.deepEqual(m.leerLinea("Collar cuero chico 1.250,50"), { codigo: "", descripcion: "Collar cuero chico", precio: "1.250,50" });
  assert.equal(m.leerLinea("Alimento Gato x 15"), null);
  assert.equal(m.leerLinea("LISTA DE PRECIOS 2026"), null);
});

await caso("detección y conversión a columnas", () => {
  const texto = "LISTA NOVIEMBRE\nM2 Jeringa 6 grs $ 2.817\nM3 Cebo 10 grs $ 1.200\n";
  assert.ok(m.pareceLineas(texto));
  assert.ok(!m.pareceLineas("Cat Chow 15kg;45000\nDog Chow 21kg;52300"));
  assert.equal(m.lineasATabla(texto), "Jeringa 6 grs\t2.817\tM2\nCebo 10 grs\t1.200\tM3");
});

informar();
