/**
 * Acceso a las credenciales (contraseñas y email de contacto) de admin y
 * apartamentos, guardadas en Supabase (tablas admin_credenciales /
 * apartamento_credenciales — ver supabase/schema.sql y
 * sql/reset_password.sql). Este es el ÚNICO lugar de la app que sabe leer o
 * escribir esas dos tablas; todo lo demás (login, cambio de contraseña,
 * "olvidé mi contraseña") pasa por estas funciones.
 *
 * El resto de los datos del edificio (periodos, recibos, pagos,
 * comprobantes) está en src/lib/repo.js (Supabase también).
 */
const { getSupabaseAdmin } = require("./supabaseAdmin");

/** Devuelve { username, passwordHash, email } del admin, o null si no existe. */
async function getAdminCredencial() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("admin_credenciales")
    .select("username, password_hash, email")
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(`Supabase (admin_credenciales): ${error.message}`);
  if (!data) return null;
  return { username: data.username, passwordHash: data.password_hash, email: data.email };
}

/** Actualiza la contraseña del admin. */
async function actualizarPasswordAdmin(username, nuevoPasswordHash) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("admin_credenciales")
    .update({ password_hash: nuevoPasswordHash, updated_at: new Date().toISOString() })
    .eq("username", username);

  if (error) throw new Error(`Supabase (admin_credenciales): ${error.message}`);
}

/** Actualiza el email de contacto del admin (para "olvidé mi contraseña"). */
async function actualizarEmailAdmin(username, email) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("admin_credenciales")
    .update({ email: email || null, updated_at: new Date().toISOString() })
    .eq("username", username);

  if (error) throw new Error(`Supabase (admin_credenciales): ${error.message}`);
}

/**
 * Devuelve { apartamentoId, codigo, passwordHash, email } por código de
 * apartamento, o null. La comparación es insensible a mayúsculas/minúsculas.
 */
async function getApartamentoCredencialPorCodigo(codigo) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("apartamento_credenciales")
    .select("apartamento_id, codigo, password_hash, email")
    .ilike("codigo", codigo)
    .maybeSingle();

  if (error) throw new Error(`Supabase (apartamento_credenciales): ${error.message}`);
  if (!data) return null;
  return { apartamentoId: data.apartamento_id, codigo: data.codigo, passwordHash: data.password_hash, email: data.email };
}

/** Actualiza la contraseña de un apartamento (self-service o reset por el admin). */
async function actualizarPasswordApartamento(apartamentoId, nuevoPasswordHash) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("apartamento_credenciales")
    .update({ password_hash: nuevoPasswordHash, updated_at: new Date().toISOString() })
    .eq("apartamento_id", apartamentoId);

  if (error) throw new Error(`Supabase (apartamento_credenciales): ${error.message}`);
}

/** Actualiza el email de contacto de un apartamento (para "olvidé mi contraseña"). Lo carga el admin desde Apartamentos. */
async function actualizarEmailApartamento(apartamentoId, email) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("apartamento_credenciales")
    .update({ email: email || null, updated_at: new Date().toISOString() })
    .eq("apartamento_id", apartamentoId);

  if (error) throw new Error(`Supabase (apartamento_credenciales): ${error.message}`);
}

module.exports = {
  getAdminCredencial,
  actualizarPasswordAdmin,
  actualizarEmailAdmin,
  getApartamentoCredencialPorCodigo,
  actualizarPasswordApartamento,
  actualizarEmailApartamento,
};
