"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type LowStockProduct = {
  id_producto: number;
  nombre: string;
  stock_actual: number;
  stock_minimo: number;
};

function esProductoStockBajo(value: unknown): value is LowStockProduct {
  if (
    typeof value !== "object" ||
    value === null ||
    !("id_producto" in value) ||
    !("nombre" in value) ||
    !("stock_actual" in value) ||
    !("stock_minimo" in value)
  ) {
    return false;
  }
  return (
    typeof value.id_producto === "number" &&
    typeof value.nombre === "string" &&
    typeof value.stock_actual === "number" &&
    typeof value.stock_minimo === "number"
  );
}

const TOPE = 12;

export default function LowStockAlert() {
  const [products, setProducts] = useState<LowStockProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchLowStock = useCallback(async (): Promise<LowStockProduct[]> => {
    const response = await fetch("/api/admin/low-stock", { cache: "no-store" });
    const body: unknown = await response.json();
    if (!response.ok) {
      const detail =
        typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
          ? body.error
          : `HTTP ${response.status}`;
      throw new Error(detail);
    }
    if (!Array.isArray(body) || !body.every(esProductoStockBajo)) {
      throw new Error("Respuesta inválida al consultar el stock bajo");
    }
    return body;
  }, []);

  useEffect(() => {
    let cancelado = false;
    fetchLowStock()
      .then((data) => {
        if (!cancelado) setProducts(data);
      })
      .catch((e: unknown) => {
        if (cancelado) return;
        console.error("Error fetching low stock:", e);
        setError(true);
      })
      .finally(() => {
        if (!cancelado) setLoading(false);
      });
    return () => {
      cancelado = true;
    };
  }, [fetchLowStock]);

  async function reintentar() {
    setLoading(true);
    setError(false);
    try {
      setProducts(await fetchLowStock());
    } catch (e) {
      console.error("Error fetching low stock:", e);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <p className="mb-6 text-sm text-muted" role="status">Consultando stock bajo...</p>;
  }

  if (error) {
    return (
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/5 p-4" role="alert">
        <p className="text-sm">No se pudo cargar la alerta de stock bajo.</p>
        <button
          type="button"
          onClick={reintentar}
          className="rounded-lg border border-line px-3 py-2 text-sm font-semibold hover:bg-hover"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (products.length === 0) return null;

  const visibles = products.slice(0, TOPE);
  const resto = products.length - visibles.length;

  return (
    <div className="mb-6 rounded-lg bg-accent p-4 text-accent-fg shadow-sm border-l-4 border-red-600">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">⚠️</span>
        <h3 className="font-bold">Alerta de Stock Bajo ({products.length})</h3>
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
        {visibles.map(p => (
          <li key={p.id_producto} className="flex justify-between bg-white/20 p-1 px-2 rounded">
            <span>{p.nombre}</span>
            <span className="font-mono font-bold">{p.stock_actual} / {p.stock_minimo}</span>
          </li>
        ))}
      </ul>
      {resto > 0 && (
        <Link href="/panel/productos?filtro=stockbajo" className="mt-3 inline-block text-sm font-semibold underline hover:no-underline">
          Ver los {products.length} productos con stock bajo
        </Link>
      )}
    </div>
  );
}
