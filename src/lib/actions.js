"use server";

/**
 * Server Actions (el "backend" de la aplicación). Cada función corre en el
 * servidor, nunca en el navegador, y es lo único con permiso para leer o
 * escribir la base de datos. Las páginas (Server/Client Components) llaman
 * estas funciones directamente desde formularios (<form action={...}>) o
 * con onClick, sin necesidad de montar rutas /api aparte.
 *
 * IMPORTANTE: en un archivo "use server" de Next.js, las funciones deben
 * exportarse con `export async function ...` (sintaxis ES Modules) para que
 * el compilador las reconozca como Server Actions.
 */
const { cookies } = require("next/headers");
const { redirect } = require("next/navigation");
const { revalidatePath } = require("next/cache");
const fs = require("fs");
const path = require("path");

const { verificarPassword, crearSesion, hashPassword } = require("./auth");
const { getSesionAdmin, getSesionApto, COOKIE_ADMIN, COOKIE_APTO } = require("./session");
const repo = require("./repo");
const credenciales = require("./credenciales");

const UN_MES_EN_SEGUNDOS = 60 * 60 * 24 * 30;

function exigirAdmin() {
  const sesion = getSesionAdmin();
  if (!sesion) throw new Error("No autorizado");
  return sesion;
}

function exigirApto() {
  const sesion = getSesionApto();
  if (!sesion) throw new Error("No autorizado");
  return sesion;
}

// ---------- Autenticación ----------

/**
 * Login único (pantalla "/"): un mismo campo "usuario" sirve tanto para el
 * código de apartamento (ej. "P1", case-insensitive) como para el usuario
 * del administrador. Se prueba primero como apartamento y, si no coincide,
 * como admin — así una sola pantalla cubre ambos roles sin pedirle al
 * usuario que elija de antemano.
 */
export async function loginUnificado(formData) {
  const usuario = String(formData.get("usuario") || "").trim();
  const password = String(formData.get("password") || "");

  if (usuario && password) {
    // ¿Coincide con el código de un apartamento?
    const apto = await repo.getApartamentoByCodigo(usuario);
    if (apto) {
      const cred = await credenciales.getApartamentoCredencialPorCodigo(apto.codigo);
      if (cred && verificarPassword(password, cred.passwordHash)) {
        const token = crearSesion({ rol: "apto", apartamentoId: apto.id, codigo: apto.codigo });
        cookies().set(COOKIE_APTO, token, { httpOnly: true, sameSite: "lax", maxAge: UN_MES_EN_SEGUNDOS, path: "/" });
        redirect("/apto/dashboard");
      }
    }

    // ¿Coincide con el usuario del administrador? (también case-insensitive)
    const credAdmin = await credenciales.getAdminCredencial();
    if (credAdmin && credAdmin.username.toLowerCase() === usuario.toLowerCase() && verificarPassword(password, credAdmin.passwordHash)) {
      const token = crearSesion({ rol: "admin", username: credAdmin.username });
      cookies().set(COOKIE_ADMIN, token, { httpOnly: true, sameSite: "lax", maxAge: UN_MES_EN_SEGUNDOS, path: "/" });
      redirect("/admin/dashboard");
    }
  }

  redirect("/?error=1");
}

export async function logout() {
  cookies().delete(COOKIE_ADMIN);
  cookies().delete(COOKIE_APTO);
  redirect("/");
}

// ---------- Cambio de contraseña ----------

export async function cambiarPasswordApto(formData) {
  const sesion = exigirApto();
  const passwordActual = String(formData.get("passwordActual") || "");
  const passwordNueva = String(formData.get("passwordNueva") || "");
  const passwordConfirmar = String(formData.get("passwordConfirmar") || "");

  const cred = await credenciales.getApartamentoCredencialPorCodigo(sesion.codigo);
  if (!cred || !verificarPassword(passwordActual, cred.passwordHash)) {
    redirect("/apto/cuenta?error=actual");
  }
  if (passwordNueva.length < 4) {
    redirect("/apto/cuenta?error=corta");
  }
  if (passwordNueva !== passwordConfirmar) {
    redirect("/apto/cuenta?error=confirmar");
  }

  await credenciales.actualizarPasswordApartamento(sesion.apartamentoId, hashPassword(passwordNueva));
  redirect("/apto/cuenta?ok=1");
}

/**
 * Cambio de contraseña unificado desde Ajustes → Cambio contraseña: el admin
 * elige a quién le cambia la contraseña (a sí mismo o a un apartamento). Si
 * es "ADMIN" exige y valida la contraseña actual (es su propia cuenta); si
 * es un apartamento, la cambia directamente sin pedir la contraseña actual
 * (el admin ya está autenticado y tiene permiso para restablecerla).
 */
export async function cambiarPasswordUsuario(formData) {
  exigirAdmin();
  const usuario = String(formData.get("usuario") || "").trim();
  const passwordActual = String(formData.get("passwordActual") || "");
  const passwordNueva = String(formData.get("passwordNueva") || "");
  const passwordConfirmar = String(formData.get("passwordConfirmar") || "");

  if (!usuario) {
    redirect("/admin/cuenta?error=usuario");
  }
  if (passwordNueva.length < 4) {
    redirect("/admin/cuenta?error=corta");
  }
  if (passwordNueva !== passwordConfirmar) {
    redirect("/admin/cuenta?error=confirmar");
  }

  if (usuario.toUpperCase() === "ADMIN") {
    const cred = await credenciales.getAdminCredencial();
    if (!cred || !verificarPassword(passwordActual, cred.passwordHash)) {
      redirect("/admin/cuenta?error=actual");
    }
    await credenciales.actualizarPasswordAdmin(cred.username, hashPassword(passwordNueva));
  } else {
    const apto = await repo.getApartamentoByCodigo(usuario);
    if (!apto) {
      redirect("/admin/cuenta?error=usuario");
    }
    await credenciales.actualizarPasswordApartamento(apto.id, hashPassword(passwordNueva));
  }

  revalidatePath("/admin/cuenta");
  redirect("/admin/cuenta?ok=1");
}

// ---------- Periodos ----------

export async function crearPeriodo(formData) {
  exigirAdmin();
  const fechaInicio = String(formData.get("fechaInicio") || "");
  await repo.crearPeriodo(fechaInicio);
  revalidatePath("/admin");
  redirect("/admin/apartamentos");
}

/** Botón rojo/verde de Ajustes → Recibos: activa o desactiva la sección
 * "Servicios públicos {mes}" de ese mes en Cobros. Si el mes activado no
 * tiene periodo creado todavía, lo crea (30 días calendario). No cambia
 * cuál es el periodo actual de facturación. */
export async function alternarMesCobros(formData) {
  exigirAdmin();
  const mes = Number(formData.get("mes"));
  const anio = Number(formData.get("anio"));
  const activoActual = formData.get("activoActual") === "true";
  if (activoActual) {
    await repo.desactivarPeriodoDelMes({ mes, anio });
  } else {
    await repo.activarPeriodoDelMes({ mes, anio });
  }
  revalidatePath("/admin/cuenta");
  revalidatePath("/admin/comprobantes");
}

/** Botón rojo/verde de un mes en Ajustes → Apto: activa o desactiva la
 * sección "Habitado en {mes} {año}" en la página Apartamentos. Si el mes ni
 * siquiera tiene periodo creado todavía, lo crea (30 días calendario). No
 * cambia cuál es el periodo actual de facturación. */
export async function alternarMesApto(formData) {
  exigirAdmin();
  const mes = Number(formData.get("mes"));
  const anio = Number(formData.get("anio"));
  const activoActual = formData.get("activoActual") === "true";
  if (activoActual) {
    await repo.desactivarApartamentoDelMes({ mes, anio });
  } else {
    await repo.activarApartamentoDelMes({ mes, anio });
  }
  revalidatePath("/admin/cuenta");
  revalidatePath("/admin/apartamentos");
}

/** Check de Ajustes → Cobros/Recibos: permite o bloquea que el apto adjunte
 * comprobante de pago ese mes. Si el mes ni siquiera tiene periodo creado
 * todavía, lo crea (30 días calendario). No cambia cuál es el periodo actual
 * de facturación. */
export async function alternarPermiteComprobante(formData) {
  exigirAdmin();
  const mes = Number(formData.get("mes"));
  const anio = Number(formData.get("anio"));
  const activoActual = formData.get("activoActual") === "true";
  if (activoActual) {
    await repo.desactivarComprobanteDelMes({ mes, anio });
  } else {
    await repo.activarComprobanteDelMes({ mes, anio });
  }
  revalidatePath("/admin/cuenta");
  revalidatePath("/apto/dashboard");
}

// ---------- Apartamentos y ocupación ----------

export async function actualizarApartamento(formData) {
  exigirAdmin();
  const apartamentoId = String(formData.get("apartamentoId"));
  // El nombre del piso ya no es editable (quedó como etiqueta fija); solo se
  // actualizan la familia y la cantidad de personas por defecto.
  const personasBase = Number(formData.get("personasBase") || 0);
  const familia = String(formData.get("familia") || "");
  await repo.actualizarApartamento(apartamentoId, { personasBase, familia });
  revalidatePath("/admin/apartamentos");
  revalidatePath("/apto/dashboard");
}

export async function agregarTramo(formData) {
  exigirAdmin();
  await repo.agregarTramoOcupacion({
    periodoId: String(formData.get("periodoId")),
    apartamentoId: String(formData.get("apartamentoId")),
    fechaInicio: String(formData.get("fechaInicio")),
    fechaFin: String(formData.get("fechaFin")),
    numPersonas: Number(formData.get("numPersonas")),
    nota: String(formData.get("nota") || ""),
  });
  revalidatePath("/admin/apartamentos");
  revalidatePath("/admin/recibos");
  revalidatePath("/admin/dashboard");
}

export async function eliminarTramo(formData) {
  exigirAdmin();
  await repo.eliminarTramoOcupacion(String(formData.get("tramoId")));
  revalidatePath("/admin/apartamentos");
  revalidatePath("/admin/recibos");
  revalidatePath("/admin/dashboard");
}

// ---------- Recibos ----------

export async function registrarRecibo(formData) {
  exigirAdmin();
  await repo.registrarRecibo({
    periodoId: String(formData.get("periodoId")),
    tipoServicio: String(formData.get("tipoServicio")),
    montoTotal: Number(formData.get("montoTotal")),
  });
  revalidatePath("/admin/recibos");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/pagos");
}

/** El admin sube el archivo de la factura original del proveedor (Agua/Luz/
 * Gas) para un recibo ya registrado — para que los apartamentos puedan
 * consultarla desde su dashboard, con el mismo visor con zoom que los
 * comprobantes de pago. */
export async function subirFactura(formData) {
  exigirAdmin();
  const reciboId = String(formData.get("reciboId"));
  const archivo = formData.get("archivo");

  if (!archivo || typeof archivo !== "object" || archivo.size === 0) {
    revalidatePath("/admin/recibos");
    return;
  }

  const bytes = Buffer.from(await archivo.arrayBuffer());
  const nombreSeguro = `factura-${reciboId}-${Date.now()}-${archivo.name}`.replace(/[^a-zA-Z0-9._-]/g, "_");
  const destino = path.join(process.cwd(), "public", "uploads", nombreSeguro);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, bytes);

  await repo.guardarFactura({ reciboId, facturaUrl: `/uploads/${nombreSeguro}` });
  revalidatePath("/admin/recibos");
  revalidatePath("/apto/dashboard");
  revalidatePath("/apto/factura");
}

// ---------- Pagos ----------

export async function marcarPago(formData) {
  exigirAdmin();
  const detalleId = String(formData.get("detalleId"));
  const estadoActual = String(formData.get("estadoActual") || "PENDIENTE");
  const nuevoEstado = estadoActual === "PAGADO" ? "PENDIENTE" : "PAGADO";
  await repo.marcarPago({
    detalleId,
    estado: nuevoEstado,
    monto: nuevoEstado === "PAGADO" ? formData.get("monto") : undefined,
    fechaPago: nuevoEstado === "PAGADO" ? new Date().toISOString().slice(0, 10) : null,
  });
  revalidatePath("/admin/pagos");
  revalidatePath("/admin/dashboard");
  revalidatePath("/apto/dashboard");
}

/**
 * Aprobar/desaprobar un comprobante desde /admin/comprobantes. A diferencia
 * de marcarPago (que el admin usa manualmente en el Dashboard), este botón
 * es la confirmación de que el admin revisó el comprobante subido: pasa el
 * estado de la cuota de PENDIENTE a APROBADO (y viceversa), lo que también
 * la cuenta como pagada en los totales y en el paz y salvo.
 */
export async function aprobarComprobante(formData) {
  exigirAdmin();
  const detalleId = String(formData.get("detalleId"));
  const estadoActual = String(formData.get("estadoActual") || "PENDIENTE");
  const nuevoEstado = estadoActual === "APROBADO" ? "PENDIENTE" : "APROBADO";
  await repo.marcarPago({
    detalleId,
    estado: nuevoEstado,
    fechaPago: nuevoEstado === "APROBADO" ? new Date().toISOString().slice(0, 10) : null,
  });
  revalidatePath("/admin/comprobantes");
  revalidatePath("/admin/dashboard");
  revalidatePath("/apto/dashboard");
}

// ---------- Comprobante de pago (subido por el apartamento) ----------

export async function subirComprobante(formData) {
  const sesion = exigirApto();
  const detalleId = String(formData.get("detalleId"));
  const referencia = String(formData.get("referencia") || "");
  const archivo = formData.get("archivo");

  let comprobanteUrl = referencia ? `Referencia: ${referencia}` : null;

  if (archivo && typeof archivo === "object" && archivo.size > 0) {
    const bytes = Buffer.from(await archivo.arrayBuffer());
    const nombreSeguro = `${sesion.codigo}-${Date.now()}-${archivo.name}`.replace(/[^a-zA-Z0-9._-]/g, "_");
    const destino = path.join(process.cwd(), "public", "uploads", nombreSeguro);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, bytes);
    comprobanteUrl = `/uploads/${nombreSeguro}`;
  }

  await repo.guardarComprobante({
    detalleId,
    comprobanteUrl: comprobanteUrl || "Comprobante marcado por el arrendatario",
    fechaSubidaComprobante: new Date().toISOString().slice(0, 10),
  });
  revalidatePath("/apto/dashboard");
  revalidatePath("/admin/pagos");
  revalidatePath("/admin/comprobantes");
}

// ---------- Gestión de comprobantes (admin) ----------

// Nota: los toggles de descarga/visibilidad se mandan como texto "true"/"false"
// (no como checkbox "on"), porque un checkbox desmarcado simplemente no viaja
// en el FormData y no habría forma de distinguir "no cambiar" de "apagar".
export async function actualizarComprobante(formData) {
  exigirAdmin();
  const detalleId = String(formData.get("detalleId"));
  const comentarioAdmin = formData.has("comentarioAdmin") ? String(formData.get("comentarioAdmin")) : undefined;
  const descargaHabilitada = formData.has("descargaHabilitada") ? formData.get("descargaHabilitada") === "true" : undefined;
  const ocultoParaApto = formData.has("ocultoParaApto") ? formData.get("ocultoParaApto") === "true" : undefined;
  await repo.actualizarComprobante({ detalleId, comentarioAdmin, descargaHabilitada, ocultoParaApto });
  revalidatePath("/admin/comprobantes");
  revalidatePath("/admin/pagos");
  revalidatePath("/apto/dashboard");
}
