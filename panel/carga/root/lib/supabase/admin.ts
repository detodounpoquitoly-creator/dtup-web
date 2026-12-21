// Panel: sin clave de servicio. Todo va con la sesión del usuario (los permisos los da la base).
import { ctx } from "../../../src/ctx";
export const supabaseAdmin = () => ctx().sb;
