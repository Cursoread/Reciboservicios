/**
 * Prueba manual (sin framework) de la lógica de prorrateo, usando el caso
 * de ejemplo del enunciado: Piso 12 inicia el periodo (día 1 a 30) con 12
 * personas, y desde el día 15 quedan solo 6.
 *
 * Ejecutar con: npm run test:calculo
 */
const { personaDiasDeTramos, calcularCuotas, diasInclusive } = require("./calculo");

function assert(cond, msg) {
  if (!cond) {
    console.error("FALLO:", msg);
    process.exit(1);
  }
  console.log("OK:", msg);
}

const d = (s) => new Date(s + "T00:00:00Z");

// --- Periodo de 30 días calendario: 1 al 30 de un mes ---
const inicioPeriodo = d("2026-06-01");
const finPeriodo = d("2026-06-30");
assert(diasInclusive(inicioPeriodo, finPeriodo) === 30, "el periodo tiene 30 dias");

// --- Apartamentos normales (sin cambios en el mes) ---
const piso1 = personaDiasDeTramos([{ fechaInicio: inicioPeriodo, fechaFin: finPeriodo, numPersonas: 4 }]);
const piso2 = personaDiasDeTramos([{ fechaInicio: inicioPeriodo, fechaFin: finPeriodo, numPersonas: 3 }]);
const piso3 = personaDiasDeTramos([{ fechaInicio: inicioPeriodo, fechaFin: finPeriodo, numPersonas: 4 }]);
const piso4_1 = personaDiasDeTramos([{ fechaInicio: inicioPeriodo, fechaFin: finPeriodo, numPersonas: 1 }]);
const piso4_2 = personaDiasDeTramos([{ fechaInicio: inicioPeriodo, fechaFin: finPeriodo, numPersonas: 2 }]);

assert(piso1 === 120, "Piso 1 (4 personas x 30 dias) = 120 persona-dias");
assert(piso4_1 === 30, "Piso 4-1 (1 persona x 30 dias) = 30 persona-dias");

// --- Caso especial: "Piso 12", 12 personas del 1 al 14, 6 personas del 15 al 30 ---
const piso12 = personaDiasDeTramos([
  { fechaInicio: d("2026-06-01"), fechaFin: d("2026-06-14"), numPersonas: 12 },
  { fechaInicio: d("2026-06-15"), fechaFin: d("2026-06-30"), numPersonas: 6 },
]);
// 14 dias x 12 personas = 168   +   16 dias x 6 personas = 96   => 264
assert(piso12 === 264, `Piso 12 (tramo mixto) = 264 persona-dias (obtenido: ${piso12})`);

// --- Prorrateo de un recibo de Agua de $900.000 entre los 6 "apartamentos" ---
const apartamentos = [
  { apartamentoId: "P1", personaDias: piso1 },
  { apartamentoId: "P2", personaDias: piso2 },
  { apartamentoId: "P3", personaDias: piso3 },
  { apartamentoId: "P4-1", personaDias: piso4_1 },
  { apartamentoId: "P4-2", personaDias: piso4_2 },
  { apartamentoId: "P12", personaDias: piso12 },
];

const montoTotal = 900000;
const resultado = calcularCuotas(montoTotal, apartamentos);

const suma = resultado.reduce((a, r) => a + r.montoAPagar, 0);
assert(Math.abs(suma - montoTotal) < 0.005, `la suma de las cuotas (${suma}) cuadra con el monto total (${montoTotal})`);

console.log("\nDetalle del prorrateo ($900.000 entre 6 apartamentos):");
console.table(
  resultado.map((r) => ({
    apartamento: r.apartamentoId,
    personaDias: r.personaDias,
    proporcion: (r.proporcion * 100).toFixed(2) + "%",
    montoAPagar: r.montoAPagar,
  }))
);

console.log("\nTodas las pruebas pasaron correctamente.");
