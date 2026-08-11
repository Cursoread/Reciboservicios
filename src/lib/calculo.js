/**
 * Lógica de cálculo para el prorrateo de recibos (Agua, Luz, Gas).
 *
 * Regla general del enunciado:
 *   cuota_apto = (personas_apto / total_personas) * monto_total_recibo
 *
 * Esa fórmula asume que TODOS los apartamentos tuvieron la misma cantidad
 * de personas durante TODO el periodo (30 días calendario). En la práctica
 * eso no siempre es así: un apartamento puede cambiar de ocupantes a mitad
 * de mes (ej. "Piso 12": empezó el día 1 con 12 personas y desde el día 15
 * quedaron solo 6).
 *
 * Para manejar ese caso sin romper la fórmula original, en vez de usar
 * "personas" usamos "persona-días": personas x número de días que esas
 * personas estuvieron en el apartamento. Un apartamento sin cambios durante
 * el mes simplemente tiene UN tramo de 30 días, y personaDias = personas*30,
 * lo cual da exactamente el mismo resultado que la fórmula simple. Un
 * apartamento con cambios (como Piso 12) tiene varios tramos que se suman.
 *
 *   cuota_apto = (personaDias_apto / total_personaDias) * monto_total_recibo
 */

/**
 * Número de días incluidos entre dos fechas (ambas incluidas).
 * @param {Date} fechaInicio
 * @param {Date} fechaFin
 * @returns {number}
 */
function diasInclusive(fechaInicio, fechaFin) {
  const ms = fechaFin.getTime() - fechaInicio.getTime();
  const dias = Math.round(ms / (1000 * 60 * 60 * 24)) + 1;
  if (dias < 0) {
    throw new Error("fechaFin no puede ser anterior a fechaInicio");
  }
  return dias;
}

/**
 * Suma personas x días de todos los tramos de ocupación de un apartamento.
 * @param {{fechaInicio: Date, fechaFin: Date, numPersonas: number}[]} tramos
 * @returns {number}
 */
function personaDiasDeTramos(tramos) {
  return tramos.reduce((acc, t) => {
    return acc + t.numPersonas * diasInclusive(t.fechaInicio, t.fechaFin);
  }, 0);
}

/** Redondeo estándar a 2 decimales (para valores monetarios). */
function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Calcula la cuota de cada apartamento para un recibo, a partir de los
 * persona-días de cada uno y el monto total del recibo.
 *
 * Los montos se redondean a 2 decimales y se ajusta el apartamento con
 * mayor participación para que la suma de las cuotas sea EXACTAMENTE igual
 * al monto total del recibo (evita descuadres de centavos por redondeo).
 *
 * @param {number} montoTotal
 * @param {{apartamentoId: string, personaDias: number}[]} apartamentos
 * @returns {{apartamentoId: string, personaDias: number, proporcion: number, montoAPagar: number}[]}
 */
function calcularCuotas(montoTotal, apartamentos) {
  if (apartamentos.length === 0) return [];

  const totalPersonaDias = apartamentos.reduce((a, b) => a + b.personaDias, 0);
  if (totalPersonaDias <= 0) {
    throw new Error(
      "El total de persona-días es 0: revisa la ocupación registrada para este periodo"
    );
  }

  const resultados = apartamentos.map((a) => {
    const proporcion = a.personaDias / totalPersonaDias;
    return {
      apartamentoId: a.apartamentoId,
      personaDias: a.personaDias,
      proporcion,
      montoAPagar: round2(proporcion * montoTotal),
    };
  });

  // Ajuste de centavos: la diferencia entre el monto total y la suma de los
  // montos ya redondeados se le suma/resta al apartamento con más participación.
  const sumaRedondeada = resultados.reduce((a, r) => a + r.montoAPagar, 0);
  const diferencia = round2(montoTotal - sumaRedondeada);
  if (diferencia !== 0) {
    const idxMayor = resultados.reduce(
      (mejorIdx, r, i, arr) => (r.proporcion > arr[mejorIdx].proporcion ? i : mejorIdx),
      0
    );
    resultados[idxMayor].montoAPagar = round2(resultados[idxMayor].montoAPagar + diferencia);
  }

  return resultados;
}

/**
 * Atajo para el caso simple: un apartamento sin cambios de ocupación durante
 * todo el periodo. Equivale a la fórmula original personas/total_personas.
 */
function tramoCompleto(fechaInicio, fechaFin, numPersonas) {
  return { fechaInicio, fechaFin, numPersonas };
}

/**
 * Personas y días de cada tramo de ocupación de un apartamento, en columnas
 * separadas, para mostrarlas así en las tablas (Admin → Recibos y su vista
 * de impresión). Si el apartamento tuvo un solo tramo (lo normal), es un
 * único número en cada columna; si tuvo cambios de ocupación en el mes
 * (como el caso "Piso 12"/Piso 3), se listan los tramos en orden
 * ("4 → 2" personas, "14 + 16" días).
 * @param {{fechaInicio: string, fechaFin: string, numPersonas: number}[]} tramos
 * @returns {{personas: string, dias: string}}
 */
function desglosarPersonasDias(tramos) {
  const { parseFecha } = require("./fechas");
  const personas = tramos.map((t) => t.numPersonas).join(" → ");
  const dias = tramos.map((t) => diasInclusive(parseFecha(t.fechaInicio), parseFecha(t.fechaFin))).join(" + ");
  return { personas, dias };
}

module.exports = { diasInclusive, personaDiasDeTramos, calcularCuotas, tramoCompleto, desglosarPersonasDias };
