import { redirect } from "next/navigation";
import type { Metadata, Viewport } from "next";
import { usuarioActual } from "@/lib/supabase/server";

// App "Tablero": inicio en baldosas 3D para el equipo (instalable en el celular).
// Va fuera de /panel para abrir a pantalla completa, sin el menú lateral.
export const metadata: Metadata = {
  title: "Tablero | De Todo Un Poquito",
  manifest: "/tablero.webmanifest",
  appleWebApp: { capable: true, title: "Tablero", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#ececec" };

export default async function Guardia({ children }: { children: React.ReactNode }) {
  const { user, rol } = await usuarioActual();
  if (!user) redirect("/login");
  if (rol === "cliente") redirect("/");
  return children;
}
