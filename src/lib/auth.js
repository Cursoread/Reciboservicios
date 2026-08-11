/**
 * Autenticación simple sin dependencias externas: hashing de contraseñas
 * con scrypt (nativo de Node) y sesiones como una cookie firmada con HMAC.
 * No se usa ninguna librería externa (bcrypt/jsonwebtoken) a propósito,
 * para que el proyecto no dependa de paquetes con binarios nativos.
 */
const crypto = require("crypto");

const SECRET = process.env.SESSION_SECRET || "cambia-este-secreto-en-produccion";

/** Genera un hash seguro de una contraseña (salt aleatorio + scrypt). */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

/** Verifica una contraseña contra un hash generado por hashPassword(). */
function verificarPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, hash] = stored.split(":");
  const hashIntentado = crypto.scryptSync(password, salt, 64).toString("hex");
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(hashIntentado, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function firmar(payloadObj) {
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString("base64url");
  const firma = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${firma}`;
}

/** Crea el valor de cookie de sesión para un rol ("admin" | "apto") y datos asociados. */
function crearSesion(datos) {
  return firmar({ ...datos, ts: Date.now() });
}

/** Verifica y decodifica una cookie de sesión. Devuelve null si es inválida. */
function leerSesion(token) {
  if (!token) return null;
  const [payload, firma] = token.split(".");
  if (!payload || !firma) return null;
  const firmaEsperada = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  if (firma.length !== firmaEsperada.length) return null;
  const ok = crypto.timingSafeEqual(Buffer.from(firma), Buffer.from(firmaEsperada));
  if (!ok) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
  } catch {
    return null;
  }
}

module.exports = { hashPassword, verificarPassword, crearSesion, leerSesion };
