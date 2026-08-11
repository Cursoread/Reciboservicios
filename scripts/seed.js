/**
 * Datos de ejemplo: los 5 apartamentos del edificio, un administrador,
 * el periodo del mes actual (30 días calendario) y un recibo de muestra
 * por cada servicio (Agua, Luz, Gas) ya calculado.
 *
 * Para demostrar cómo se parametriza un cambio de personas a mitad de mes
 * (el caso "Piso 12" que menciona el usuario: empezó con 12 personas y el
 * día 15 quedaron 6), en este seed el Piso 3 simula ese mismo patrón:
 * arranca el periodo con 4 personas y el día 15 quedan solo 2. Así se
 * puede ver en el panel admin cómo funciona el prorrateo cuando hay
 * cambios de ocupación dentro del mes.
 *
 * Ejecutar con: npm run seed
 */
const { leerDB, guardarDB, id } = require("../src/lib/db");
const { hashPassword } = require("../src/lib/auth");
const { parseFecha, formatFecha, sumarDias, etiquetaMes } = require("../src/lib/fechas");
const { personaDiasDeTramos, calcularCuotas } = require("../src/lib/calculo");

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "asd123";

function main() {
  const db = leerDB();

  // --- Admin ---
  db.admin = { username: ADMIN_USERNAME, passwordHash: hashPassword(ADMIN_PASSWORD) };

  // --- Apartamentos (datos del edificio del enunciado) ---
  const apartamentosData = [
    { codigo: "P1", nombre: "Piso 1", piso: 1, personasBase: 4, password: "123" },
    { codigo: "P2", nombre: "Piso 2", piso: 2, personasBase: 3, password: "123" },
    { codigo: "P3", nombre: "Piso 3", piso: 3, personasBase: 4, password: "123" },
    { codigo: "P4-1", nombre: "Piso 4 - Apto 1", piso: 4, personasBase: 1, password: "123" },
    { codigo: "P4-2", nombre: "Piso 4 - Apto 2", piso: 4, personasBase: 2, password: "123" },
  ];

  db.apartamentos = apartamentosData.map((a) => ({
    id: id(),
    codigo: a.codigo,
    nombre: a.nombre,
    piso: a.piso,
    personasBase: a.personasBase,
    passwordHash: hashPassword(a.password),
    activo: true,
  }));

  const porCodigo = Object.fromEntries(db.apartamentos.map((a) => [a.codigo, a]));

  // --- Periodo de facturación: mes actual, 30 días calendario ---
  const hoy = new Date();
  const fechaInicio = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), 1));
  const fechaFin = sumarDias(fechaInicio, 29);

  const periodo = {
    id: id(),
    etiqueta: etiquetaMes(fechaInicio),
    fechaInicio: formatFecha(fechaInicio),
    fechaFin: formatFecha(fechaFin),
    cerrado: false,
  };
  db.periodos = [periodo];

  db.ocupaciones = [];
  for (const apto of db.apartamentos) {
    if (apto.codigo === "P3") {
      // Demo del caso "cambio de personas a mitad de mes" (como Piso 12)
      const mitad = sumarDias(fechaInicio, 13); // día 14
      const dia15 = sumarDias(fechaInicio, 14); // día 15
      db.ocupaciones.push({
        id: id(),
        apartamentoId: apto.id,
        periodoId: periodo.id,
        fechaInicio: formatFecha(fechaInicio),
        fechaFin: formatFecha(mitad),
        numPersonas: 4,
        nota: "Ocupación inicial del mes",
      });
      db.ocupaciones.push({
        id: id(),
        apartamentoId: apto.id,
        periodoId: periodo.id,
        fechaInicio: formatFecha(dia15),
        fechaFin: formatFecha(fechaFin),
        numPersonas: 2,
        nota: "Demo: 2 personas se mudaron el día 15 (mismo patrón del ejemplo 'Piso 12')",
      });
    } else {
      db.ocupaciones.push({
        id: id(),
        apartamentoId: apto.id,
        periodoId: periodo.id,
        fechaInicio: formatFecha(fechaInicio),
        fechaFin: formatFecha(fechaFin),
        numPersonas: apto.personasBase,
        nota: null,
      });
    }
  }

  // --- Recibos de ejemplo (Agua, Luz, Gas) ya calculados ---
  db.recibos = [];
  db.detalles = [];
  db.pagos = [];

  const montos = { AGUA: 450000, LUZ: 780000, GAS: 260000 };

  for (const [tipoServicio, montoTotal] of Object.entries(montos)) {
    const recibo = { id: id(), periodoId: periodo.id, tipoServicio, montoTotal, fechaRegistro: new Date().toISOString() };
    db.recibos.push(recibo);

    const entradas = db.apartamentos.map((apto) => {
      const tramos = db.ocupaciones
        .filter((o) => o.periodoId === periodo.id && o.apartamentoId === apto.id)
        .map((o) => ({ fechaInicio: parseFecha(o.fechaInicio), fechaFin: parseFecha(o.fechaFin), numPersonas: o.numPersonas }));
      return { apartamentoId: apto.id, personaDias: personaDiasDeTramos(tramos) };
    });

    const resultados = calcularCuotas(montoTotal, entradas);
    for (const r of resultados) {
      const detalle = { id: id(), reciboId: recibo.id, apartamentoId: r.apartamentoId, personaDias: r.personaDias, proporcion: r.proporcion, montoAPagar: r.montoAPagar };
      db.detalles.push(detalle);
      db.pagos.push({
        id: id(),
        detalleId: detalle.id,
        estado: "PENDIENTE",
        monto: null,
        fechaPago: null,
        comprobanteUrl: null,
        metodo: null,
        fechaSubidaComprobante: null,
        comentarioAdmin: null,
        descargaHabilitada: true,
        ocultoParaApto: false,
      });
    }
  }

  guardarDB(db);

  console.log("Listo. Datos de ejemplo cargados en data/db.json\n");
  console.log("Usuario admin:", ADMIN_USERNAME, "/ contraseña:", ADMIN_PASSWORD);
  console.log("Apartamentos y contraseñas de ejemplo:");
  for (const a of apartamentosData) {
    console.log(`  - ${a.codigo} (${a.nombre}): contraseña "${a.password}"`);
  }
}

main();
