"use client";

import { useEffect, useState } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";

type PromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type NavigatorConStandalone = Navigator & { standalone?: boolean };

export default function InstalarPWA({ className = "" }: { className?: string }) {
  const [evento, setEvento] = useState<PromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [instalada, setInstalada] = useState(false);
  const [ayuda, setAyuda] = useState(false);

  useEffect(() => {
    const nav = window.navigator as NavigatorConStandalone;
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
    const esIos =
      /iPad|iPhone|iPod/.test(nav.userAgent) ||
      (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);

    queueMicrotask(() => {
      setInstalada(standalone);
      setIos(esIos);
    });

    const alPrompt = (e: Event) => {
      e.preventDefault();
      setEvento(e as PromptEvent);
    };
    const alInstalar = () => {
      setInstalada(true);
      setEvento(null);
    };

    window.addEventListener("beforeinstallprompt", alPrompt);
    window.addEventListener("appinstalled", alInstalar);
    return () => {
      window.removeEventListener("beforeinstallprompt", alPrompt);
      window.removeEventListener("appinstalled", alInstalar);
    };
  }, []);

  if (instalada) return null;

  async function instalar() {
    if (evento) {
      await evento.prompt();
      const eleccion = await evento.userChoice;
      if (eleccion.outcome === "accepted") setInstalada(true);
      setEvento(null);
      return;
    }
    setAyuda(true);
  }

  return (
    <>
      <button type="button" onClick={instalar} className={className}>
        <Download size={16} />
        Instalar app
      </button>

      {ayuda && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Cómo instalar la app"
        >
          <div className="w-full max-w-md rounded-2xl border border-line bg-panel p-5 shadow-2xl">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Smartphone size={22} className="text-accent" />
                <h2 className="text-lg font-bold">Instalar la app</h2>
              </div>
              <button
                type="button"
                onClick={() => setAyuda(false)}
                aria-label="Cerrar"
                className="grid size-9 place-items-center rounded-lg border border-line hover:bg-hover"
              >
                <X size={18} />
              </button>
            </div>

            {ios ? (
              <ol className="space-y-2 text-sm text-muted">
                <li>1. Abrí esta página en Safari (no dentro de otra app).</li>
                <li className="flex items-center gap-1">
                  2. Tocá el botón Compartir <Share size={15} className="inline" />.
                </li>
                <li>3. Elegí “Agregar a pantalla de inicio”.</li>
                <li>4. Confirmá con “Agregar”.</li>
              </ol>
            ) : (
              <ol className="space-y-2 text-sm text-muted">
                <li>1. Abrí esta página en Chrome.</li>
                <li>2. Tocá el menú de tres puntos (⋮), arriba a la derecha.</li>
                <li>3. Elegí “Instalar app” o “Agregar a pantalla de inicio”.</li>
                <li>4. Confirmá con “Instalar”.</li>
              </ol>
            )}

            <p className="mt-4 text-xs text-muted">
              Si el botón no aparece, actualizá la página y volvé a intentar. La app se abre en
              pantalla completa desde el ícono.
            </p>
            <button
              type="button"
              onClick={() => setAyuda(false)}
              className="mt-4 w-full rounded-lg bg-accent py-2.5 text-sm font-semibold text-accent-fg"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
