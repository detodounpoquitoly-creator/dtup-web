import { guardiaAdmin } from "@/lib/permisos";

export const metadata = { title: "Gestión de precios" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  await guardiaAdmin();
  return <>{children}</>;
}
