/**
 * Helpers de sesión para Server Components: leen las cookies firmadas y
 * devuelven quién está autenticado (o null). Se usan en los layouts de
 * /admin y /apto para proteger esas secciones.
 */
const { cookies } = require("next/headers");
const { leerSesion } = require("./auth");

const COOKIE_ADMIN = "session_admin";
const COOKIE_APTO = "session_apto";

function getSesionAdmin() {
  const token = cookies().get(COOKIE_ADMIN)?.value;
  const datos = leerSesion(token);
  if (!datos || datos.rol !== "admin") return null;
  return datos;
}

function getSesionApto() {
  const token = cookies().get(COOKIE_APTO)?.value;
  const datos = leerSesion(token);
  if (!datos || datos.rol !== "apto") return null;
  return datos;
}

module.exports = { getSesionAdmin, getSesionApto, COOKIE_ADMIN, COOKIE_APTO };
