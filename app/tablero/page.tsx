import Link from "next/link";
import { Store, Warehouse, FileUp, UserCog, LayoutGrid, type LucideIcon } from "lucide-react";
import { usuarioActual } from "@/lib/supabase/server";
import { puede } from "@/lib/permisos";
import s from "./tablero.module.css";

type Baldosa = { k: string; href: string; nombre: string; detalle: string; icono: LucideIcon; ancha?: boolean; ver: boolean };

export default async function Tablero() {
  const { rol, nombre, permisos } = await usuarioActual();
  const admin = rol === "administrador";
  // Para sumar una herramienta: agregar una baldosa acá (el tablero se acomoda solo).
  const baldosas: Baldosa[] = [
    { k: "usuarios", href: "/panel/usuarios", nombre: "Usuarios y permisos", detalle: "Quién entra y qué ve", icono: UserCog, ver: admin },
    { k: "deposito", href: "/panel/deposito", nombre: "Depósito", detalle: "Stock y fraccionados", icono: Warehouse, ver: admin || permisos.includes("productos.stock") },
    { k: "mostrador", href: "/panel/mostrador", nombre: "Mostrador", detalle: "Cobrar y caja del día", icono: Store, ver: puede(rol, permisos, "ventas") },
    { k: "cargar", href: "/panel/cargadedocumentos", nombre: "Cargar comprobante", detalle: "Foto o archivo", icono: FileUp, ver: admin },
  ];
  const visibles = baldosas.filter((b) => b.ver);
  return (
    <div className={s.pagina}>
      <header className={s.cabecera}>
        <div>
          <h1 className={s.titulo}>Tablero</h1>
          <p className={s.sub}>{nombre}</p>
        </div>
        <Link href="/panel" className={s.panelLink}><LayoutGrid size={16} />Panel completo</Link>
      </header>
      {visibles.length === 0 ? (
        <p className={s.sub}>Todavía no tenés herramientas habilitadas. Pedile acceso al administrador.</p>
      ) : (
        <div className={s.escena}>
          <nav className={s.tablero} aria-label="Herramientas">
            {visibles.map(({ k, href, nombre, detalle, icono: Icono, ancha }) => (
              <Link key={k} href={href} className={`${s.baldosa} ${ancha ? s.ancha : ""}`}>
                <span className={s.icono}><Icono strokeWidth={1.8} /></span>
                <span className={s.nombre}>{nombre}</span>
                <span className={s.detalle}>{detalle}</span>
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
