/**
 * ======================================================================
 * AGREGAR ESTE BLOQUE a src/lib/actions.js (al final, antes del cierre del
 * archivo). También agregá estos imports arriba, junto a los que ya tenés:
 *
 *   const { crearTokenReset, verificarToken, marcarTokenUsado } = require("./passwordReset");
 *   const { enviarEmailReset } = require("./email");
 *
 * (repo, credenciales, hashPassword, redirect, revalidatePath y exigirAdmin
 * ya existen en tu actions.js, no hace falta duplicarlos)
 * ======================================================================
 */

// ---------- Olvidé mi contraseña ----------

/**
 * Pantalla pública "Olvidé mi contraseña": el usuario escribe su código de
 * apartamento (ej. "P1") o "admin". Si esa cuenta tiene un email cargado,
 * le mandamos el link de reseteo. Por seguridad, la respuesta es siempre la
 * misma pantalla de "revisá tu correo" exista o no la cuenta, y tenga o no
 * email cargado — así no se puede usar este formulario para averiguar qué
 * usuarios existen.
 */
export async function solicitarResetPassword(formData) {
  const usuario = String(formData.get("usuario") || "").trim();

  if (usuario) {
    if (usuario.toUpperCase() === "ADMIN") {
      const cred = await credenciales.getAdminCredencial();
      if (cred?.email) {
        const token = await crearTokenReset({ tipo: "admin", referencia: cred.username });
        await enviarEmailReset({ to: cred.email, nombre: "Administrador", token });
      }
    } else {
      const apto = await repo.getApartamentoByCodigo(usuario);
      if (apto) {
        const cred = await credenciales.getApartamentoCredencialPorCodigo(apto.codigo);
        if (cred?.email) {
          const token = await crearTokenReset({ tipo: "apto", referencia: cred.apartamentoId });
          await enviarEmailReset({ to: cred.email, nombre: apto.nombre, token });
        }
      }
    }
  }

  redirect("/olvide-password?enviado=1");
}

/** Pantalla pública /reset-password?token=... — valida el token y cambia la contraseña. */
export async function confirmarResetPassword(formData) {
  const token = String(formData.get("token") || "");
  const passwordNueva = String(formData.get("passwordNueva") || "");
  const passwordConfirmar = String(formData.get("passwordConfirmar") || "");

  const info = await verificarToken(token);
  if (!info) {
    redirect("/reset-password?error=token");
  }
  if (passwordNueva.length < 4) {
    redirect(`/reset-password?token=${token}&error=corta`);
  }
  if (passwordNueva !== passwordConfirmar) {
    redirect(`/reset-password?token=${token}&error=confirmar`);
  }

  const hash = hashPassword(passwordNueva);
  if (info.tipo === "admin") {
    await credenciales.actualizarPasswordAdmin(info.referencia, hash);
  } else {
    await credenciales.actualizarPasswordApartamento(info.referencia, hash);
  }
  await marcarTokenUsado(info.id);

  redirect("/?reset=1");
}

// ---------- Email de contacto (para poder usar "Olvidé mi contraseña") ----------

/** El admin carga/edita el email de contacto de un apartamento, desde Apartamentos. */
export async function actualizarEmailApartamentoAccion(formData) {
  exigirAdmin();
  const apartamentoId = String(formData.get("apartamentoId") || "");
  const email = String(formData.get("email") || "").trim();
  await credenciales.actualizarEmailApartamento(apartamentoId, email);
  revalidatePath("/admin/apartamentos");
}

/** El admin carga/edita su propio email de contacto, desde Ajustes → Cuenta. */
export async function actualizarEmailAdminAccion(formData) {
  const sesion = exigirAdmin();
  const email = String(formData.get("email") || "").trim();
  await credenciales.actualizarEmailAdmin(sesion.username, email);
  revalidatePath("/admin/cuenta");
}
