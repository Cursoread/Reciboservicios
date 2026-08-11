/**
 * Cliente de Supabase para uso EXCLUSIVO del servidor (Server Actions y
 * Server Components). Usa la "secret key" (equivalente moderno del
 * service_role key), que se salta Row Level Security y tiene permisos
 * totales — por eso este archivo nunca debe importarse desde código que
 * se envíe al navegador ("use client").
 *
 * Solo se usa para las tablas de credenciales (admin_credenciales,
 * apartamento_credenciales). El resto de los datos del edificio sigue
 * viviendo en data/db.json, gestionado por src/lib/db.js y src/lib/repo.js.
 */
const { createClient } = require("@supabase/supabase-js");

let cliente = null;

function getSupabaseAdmin() {
  if (cliente) return cliente;

  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "Faltan las variables de entorno SUPABASE_URL / SUPABASE_SECRET_KEY. " +
        "Copia .env.example a .env.local y complétalas con los datos de tu proyecto de Supabase."
    );
  }

  cliente = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cliente;
}

module.exports = { getSupabaseAdmin };
