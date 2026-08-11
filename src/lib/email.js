/**
 * Envío de correos con Resend (https://resend.com). Solo se usa desde el
 * servidor (Server Actions), nunca desde el navegador.
 *
 * Variables de entorno requeridas:
 *   RESEND_API_KEY  → la API key de tu cuenta de Resend.
 *   EMAIL_FROM      → remitente, ej. "Recibos del Edificio <no-responder@tudominio.com>".
 *                      Mientras no verifiques un dominio propio en Resend, podés
 *                      usar el remitente de pruebas "onboarding@resend.dev"
 *                      (solo entrega a la cuenta con la que te registraste).
 *   APP_URL         → URL pública del sitio, ej. "https://reciboservicios.netlify.app"
 *                      (se usa para armar el link de recuperación).
 */
const { Resend } = require("resend");

let cliente = null;

function getResend() {
  if (cliente) return cliente;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("Falta RESEND_API_KEY en las variables de entorno.");
  }
  cliente = new Resend(apiKey);
  return cliente;
}

/** Envía el correo con el link para restablecer contraseña. `token` va en texto plano en el link (nunca se guarda así en la base de datos). */
async function enviarEmailReset({ to, nombre, token }) {
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const link = `${appUrl}/reset-password?token=${token}`;
  const from = process.env.EMAIL_FROM || "Recibos del Edificio <onboarding@resend.dev>";

  const resend = getResend();
  const { error } = await resend.emails.send({
    from,
    to,
    subject: "Restablecer tu contraseña — Recibos del Edificio",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; color: #1e293b;">
        <h2 style="margin-bottom: 4px;">Restablecer contraseña</h2>
        <p>Hola${nombre ? " " + nombre : ""},</p>
        <p>Pediste restablecer tu contraseña de Recibos del Edificio. Este enlace es válido por 30 minutos:</p>
        <p style="margin: 24px 0;">
          <a href="${link}" style="display:inline-block;background:#4f46e5;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;">
            Restablecer contraseña
          </a>
        </p>
        <p style="font-size: 13px; color: #64748b;">
          Si no pediste esto, podés ignorar este correo — tu contraseña actual sigue funcionando.
        </p>
      </div>
    `,
  });

  if (error) throw new Error(`Resend: ${error.message || JSON.stringify(error)}`);
}

module.exports = { enviarEmailReset };
