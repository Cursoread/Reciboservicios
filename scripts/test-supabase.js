/**
 * Diagnóstico de conexión a Supabase. No usa @supabase/supabase-js para
 * aislar el problema: si esto también falla con "fetch failed", el
 * problema es de red/Node, no del código de la app. Imprime el error
 * completo (incluyendo `cause`), que es lo que supabase-js no nos deja ver.
 *
 * Uso:
 *   node --env-file=.env.local scripts/test-supabase.js
 */
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;

console.log("Node:", process.version);
console.log("SUPABASE_URL:", url);
console.log("SUPABASE_SECRET_KEY presente:", !!key, key ? `(empieza con ${key.slice(0, 10)}...)` : "");
console.log("---");

if (!url || !key) {
  console.error("Faltan variables de entorno. ¿Corriste con --env-file=.env.local ?");
  process.exit(1);
}

fetch(`${url}/rest/v1/admin_credenciales?select=username&limit=1`, {
  headers: { apikey: key, Authorization: `Bearer ${key}` },
})
  .then(async (r) => {
    console.log("HTTP status:", r.status);
    console.log("Body:", await r.text());
  })
  .catch((err) => {
    console.error("FETCH FALLÓ");
    console.error("name:", err.name);
    console.error("message:", err.message);
    console.error("cause:", err.cause);
    console.error(err);
  });
