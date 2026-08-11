/** Utilidades pequeñas de fechas (formato "YYYY-MM-DD", todo en UTC para evitar líos de zona horaria). */

function parseFecha(str) {
  // str: "YYYY-MM-DD"
  const [y, m, d] = str.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatFecha(date) {
  return date.toISOString().slice(0, 10);
}

function sumarDias(date, dias) {
  const copia = new Date(date.getTime());
  copia.setUTCDate(copia.getUTCDate() + dias);
  return copia;
}

function etiquetaMes(date) {
  const meses = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
  ];
  return `${meses[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

module.exports = { parseFecha, formatFecha, sumarDias, etiquetaMes };
