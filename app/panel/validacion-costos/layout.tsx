import { guardiaAdmin } from "@/lib/permisos";

export const metadata = { title: "Validación de costos" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  await guardiaAdmin();
  return <>{children}</>;
}
