// Panel: el usuario es el de la sesión del panel. "administrador" = tiene tildada la casilla Cargar comprobantes.
import { ctx } from "../../../src/ctx";
export async function usuarioActual() {
  const c = ctx();
  return { sb: c.sb, user: c.user, rol: c.rol, nombre: c.nombre, permisos: [] as string[] };
}
