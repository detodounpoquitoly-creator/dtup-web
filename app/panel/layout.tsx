import { redirect } from "next/navigation";
import { usuarioActual } from "@/lib/supabase/server";
import { SECCIONES } from "@/lib/secciones";
import { puede } from "@/lib/permisos";
import { waInvitar } from "@/lib/whatsapp";
import LowStockAlert from "@/components/panel/LowStockAlert";
import PanelShell, { type PanelNavItem } from "@/components/panel/PanelShell";

const CORTOS: Record<string, string> = {
  "/panel/productos": "Productos",
  "/panel/ventas": "Ventas",
  "/panel/drive": "Drive",
  "/panel/compras": "Comprob.",
  "/panel/proveedores": "Proveed.",
  "/panel/propuestas": "Propuestas",
  "/panel/asistente": "Asistente",
  "/panel/crecimiento": "Clientes",
  "/panel/usuarios": "Usuarios",
  "/panel/apariencia": "Apariencia",
};

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user, rol, nombre, permisos } = await usuarioActual();
  if (!user) redirect("/login");
  if (rol === "cliente") redirect("/");

  const items: PanelNavItem[] = [
    ...SECCIONES.filter(
      (s) =>
        !("menu" in s) &&
        (puede(rol, permisos, s.k) || (s.k === "productos" && puede(rol, permisos, "stock")))
    ).map((s) => ({
      href: s.href,
      label: s.label,
      short: CORTOS[s.href] ?? s.label,
      icon: s.k,
    })),
    { href: "/panel/asistente", label: "Asistente", short: "Asistente", icon: "asistente" },
    ...(rol === "administrador"
      ? [
          {
            href: "/panel/crecimiento",
            label: "Recomendaciones",
            short: "Clientes",
            icon: "crecimiento",
          },
        ]
      : []),
    ...(rol === "administrador"
      ? [
          {
            href: "/panel/usuarios",
            label: "Usuarios y permisos",
            short: "Usuarios",
            icon: "usuarios",
          },
        ]
      : []),
    ...(rol === "administrador"
      ? [
          {
            href: "/panel/apariencia",
            label: "Apariencia",
            short: "Apariencia",
            icon: "apariencia",
          },
        ]
      : []),
  ];

  return (
    <PanelShell items={items} nombre={nombre ?? ""} rol={rol ?? ""} waUrl={waInvitar()}>
      {rol === "administrador" && <LowStockAlert />}
      {children}
    </PanelShell>
  );
}
