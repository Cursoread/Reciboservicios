/**
 * Tokens de un solo uso para "Olvidé mi contraseña", guardados en Supabase
 * (tabla password_reset_tokens — ver sql/reset_password.sql). El token en
 * texto plano solo viaja por email; en la base de datos se guarda su hash
 * SHA-256, igual que un password hash, para que nadie pueda restablecer una
 * contraseña ajena aunque lea la tabla.
 */
const crypto = require("crypto");
const { getSupabaseAdmin } = require("./supabaseAdmin");

const MINUTOS_VALIDEZ = 30;

function generarToken() {
  return crypto.randomBytes(32).toString("hex");
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Crea un token de reseteo para una cuenta y devuelve el token EN TEXTO
 * PLANO (para mandarlo por email) — no queda guardado así en ningún lado.
 * @param {"admin"|"apto"} tipo
 * @param {string} referencia username (admin) o apartamentoId (apto)
 */
async function crearTokenReset({ tipo, referencia }) {
  const supabase = getSupabaseAdmin();
  const token = generarToken();
  const expiraEn = new Date(Date.now() + MINUTOS_VALIDEZ * 60 * 1000).toISOString();

  const { error } = await supabase.from("password_reset_tokens").insert({
    tipo,
    referencia,
    token_hash: hashToken(token),
    expira_en: expiraEn,
  });
  if (error) throw new Error(`Supabase (password_reset_tokens): ${error.message}`);

  return token;
}

/** Verifica un token (texto plano). Devuelve { id, tipo, referencia } o null si no existe, ya se usó, o expiró. */
async function verificarToken(tokenPlano) {
  if (!tokenPlano) return null;
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("password_reset_tokens")
    .select("*")
    .eq("token_hash", hashToken(tokenPlano))
    .eq("usado", false)
    .maybeSingle();
  if (error) throw new Error(`Supabase (password_reset_tokens): ${error.message}`);
  if (!data) return null;
  if (new Date(data.expira_en).getTime() < Date.now()) return null;
  return { id: data.id, tipo: data.tipo, referencia: data.referencia };
}

/** Marca el token como usado, para que no se pueda reutilizar el mismo link. */
async function marcarTokenUsado(id) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("password_reset_tokens").update({ usado: true }).eq("id", id);
  if (error) throw new Error(`Supabase (password_reset_tokens): ${error.message}`);
}

module.exports = { crearTokenReset, verificarToken, marcarTokenUsado };
