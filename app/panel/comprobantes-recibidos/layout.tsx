import { guardia } from "@/lib/permisos";

export const metadata = { title: "Comprobantes recibidos" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  await guardia("compras", "proveedores");
  return <>{children}</>;
}
