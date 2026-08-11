function formatoMoneda(valor) {
  const numero = Number(valor || 0);
  return "$" + numero.toLocaleString("es-CO", { maximumFractionDigits: 0 });
}

// Colores suaves (pastel) por tipo de servicio, para diferenciar columnas en
// tablas sin perder legibilidad (fondo claro + texto de buen contraste).
const COLORES_SERVICIO = {
  AGUA: "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300",
  LUZ: "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
  GAS: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
};
const COLOR_SERVICIO_DEFECTO = "bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-300";

function colorServicio(tipoServicio) {
  return COLORES_SERVICIO[tipoServicio] || COLOR_SERVICIO_DEFECTO;
}

const EXTENSIONES_IMAGEN = [".jpg", ".jpeg", ".png", ".webp", ".gif"];

/** true si la URL de un comprobante subido apunta a un archivo de imagen
 * (para decidir si se puede abrir en el visor con zoom o no). */
function esImagen(url) {
  if (!url) return false;
  const limpio = url.split("?")[0].toLowerCase();
  return EXTENSIONES_IMAGEN.some((ext) => limpio.endsWith(ext));
}

module.exports = { formatoMoneda, colorServicio, esImagen };
