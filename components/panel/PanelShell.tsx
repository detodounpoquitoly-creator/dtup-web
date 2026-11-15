"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Boxes,
  Building2,
  Circle,
  ClipboardList,
  Gift,
  HardDrive,
  LogOut,
  Menu,
  MoreHorizontal,
  Package,
  PackageCheck,
  Palette,
  Receipt,
  ShoppingCart,
  Sparkles,
  Store,
  Tag,
  Truck,
  UserCog,
  X,
  type LucideIcon,
} from "lucide-react";
import ThemeToggle from "@/components/theme-toggle";
import InstalarPWA from "@/components/pwa/InstalarPWA";

const ICONOS: Record<string, LucideIcon> = {
  stock: Boxes,
  ventas: ShoppingCart,
  pedidos: PackageCheck,
  productos: Package,
  ofertas: Tag,
  ingreso: Truck,
  compras: Receipt,
  proveedores: Building2,
  propuestas: ClipboardList,
  drive: HardDrive,
  asistente: Sparkles,
  crecimiento: Gift,
  usuarios: UserCog,
  apariencia: Palette,
};

const PRIORIDAD = [
  "/panel/productos",
  "/panel/ventas",
  "/panel/drive",
  "/panel/asistente",
  "/panel/compras",
  "/panel/proveedores",
  "/panel/propuestas",
  "/panel/usuarios",
  "/panel/crecimiento",
  "/panel/apariencia",
];

export type PanelNavItem = {
  href: string;
  label: string;
  short: string;
  icon: string;
};

type Props = {
  items: PanelNavItem[];
  nombre: string;
  rol: string;
  waUrl: string;
  children: ReactNode;
};

const Icono = ({ name, size = 18 }: { name: string; size?: number }) => {
  const Cmp = ICONOS[name] ?? Circle;
  return <Cmp size={size} aria-hidden="true" />;
};

export default function PanelShell({ items, nombre, rol, waUrl, children }: Props) {
  const pathname = usePathname();
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = anterior;
    };
  }, [abierto]);

  const activo = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const ordenados = [...items].sort((a, b) => {
    const ia = PRIORIDAD.indexOf(a.href);
    const ib = PRIORIDAD.indexOf(b.href);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });
  const principales = ordenados.slice(0, 4);
  const rolLegible = rol === "administrador" ? "Administrador" : rol === "vendedor" ? "Vendedor" : rol;

  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-panel p-3 lg:flex">
        <div className="px-3 py-3">
          <p className="font-bold">
            De Todo Un <span className="text-accent">Poquito</span>
          </p>
          <p className="text-xs text-muted">
            {nombre} · {rolLegible}
          </p>
        </div>
        <nav className="mt-2 flex-1 space-y-1" aria-label="Secciones del panel">
          {items.map(({ href, label, icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-hover ${
                activo(href) ? "bg-hover text-accent" : ""
              }`}
            >
              <Icono name={icon} />
              {label}
            </Link>
          ))}
        </nav>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-2 rounded-lg border border-line px-3 py-2.5 text-sm font-semibold hover:bg-hover"
        >
          Invitar por WhatsApp
        </a>
        <div className="flex items-center gap-2 border-t border-line pt-3">
          <Link
            href="/"
            className="flex flex-1 items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted hover:bg-hover"
          >
            <Store size={16} /> Tienda
          </Link>
          <ThemeToggle />
          <form action="/auth/salir" method="post">
            <button
              aria-label="Salir"
              className="grid size-9 place-items-center rounded-lg border border-line hover:bg-hover"
            >
              <LogOut size={16} />
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-line bg-panel/95 px-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setAbierto(true)}
            aria-label="Abrir menú"
            aria-expanded={abierto}
            className="grid size-10 place-items-center rounded-lg border border-line hover:bg-hover"
          >
            <Menu size={20} />
          </button>
          <div className="min-w-0 text-center">
            <p className="truncate text-sm font-bold">
              De Todo Un <span className="text-accent">Poquito</span>
            </p>
            <p className="truncate text-[11px] text-muted">
              {nombre} · {rolLegible}
            </p>
          </div>
          <ThemeToggle />
        </header>

        <main className="min-w-0 flex-1 p-3 pb-24 sm:p-4 lg:p-6 lg:pb-6">{children}</main>

        <nav
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-panel/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur lg:hidden"
          aria-label="Accesos rápidos"
        >
          <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
            {principales.map(({ href, short, icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={activo(href) ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-[10px] font-semibold ${
                  activo(href) ? "bg-hover text-accent" : "text-muted hover:bg-hover"
                }`}
              >
                <Icono name={icon} size={21} />
                <span className="max-w-full truncate">{short}</span>
              </Link>
            ))}
            <button
              type="button"
              onClick={() => setAbierto(true)}
              className="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-[10px] font-semibold text-muted hover:bg-hover"
              aria-label="Más secciones"
            >
              <MoreHorizontal size={21} />
              <span>Más</span>
            </button>
          </div>
        </nav>
      </div>

      {abierto && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú del panel">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setAbierto(false)}
            className="absolute inset-0 bg-black/50"
          />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col border-r border-line bg-panel shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-line p-4">
              <div className="min-w-0">
                <p className="font-bold">
                  De Todo Un <span className="text-accent">Poquito</span>
                </p>
                <p className="truncate text-xs text-muted">
                  {nombre} · {rolLegible}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                aria-label="Cerrar menú"
                className="grid size-10 shrink-0 place-items-center rounded-lg border border-line hover:bg-hover"
              >
                <X size={20} />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Secciones del panel">
              {items.map(({ href, label, icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setAbierto(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold ${
                    activo(href) ? "bg-hover text-accent" : "hover:bg-hover"
                  }`}
                >
                  <Icono name={icon} />
                  {label}
                </Link>
              ))}
            </nav>
            <div className="space-y-2 border-t border-line p-3">
              <InstalarPWA className="flex w-full items-center justify-center gap-2 rounded-lg border border-line px-3 py-2.5 text-sm font-semibold hover:bg-hover" />
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg border border-line px-3 py-2.5 text-center text-sm font-semibold hover:bg-hover"
              >
                Invitar por WhatsApp
              </a>
              <div className="flex items-center gap-2">
                <Link
                  href="/"
                  onClick={() => setAbierto(false)}
                  className="flex flex-1 items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted hover:bg-hover"
                >
                  <Store size={16} /> Tienda
                </Link>
                <ThemeToggle />
                <form action="/auth/salir" method="post">
                  <button
                    aria-label="Salir"
                    className="grid size-9 place-items-center rounded-lg border border-line hover:bg-hover"
                  >
                    <LogOut size={16} />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
