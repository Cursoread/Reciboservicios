const NOMBRES_MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

/**
 * Grid reutilizable de 12 botones (uno por mes del año), rojo (inactivo) /
 * verde (activo), para las ventanas "Cobros/Recibos" y "Apto" de Ajustes.
 *
 * - `campoActivo`: nombre del campo de `meses` que indica si ese mes está
 *   activo ("activo" para Cobros/Recibos, "activoApto" para Apto).
 * - `accion`: server action a la que postea cada botón (alternarMesCobros o
 *   alternarMesApto).
 * - `campoCheck`/`accionCheck` (opcionales): si se pasan, se agrega un check
 *   pequeño debajo de cada botón (ej. "permiteComprobante" en Cobros/Recibos,
 *   que habilita o esconde para el apto la opción de adjuntar comprobante
 *   ese mes) — independiente del color rojo/verde del botón principal.
 */
export default function RecibosMeses({
  anio,
  meses,
  titulo,
  descripcion,
  Icono,
  accion,
  campoActivo,
  campoCheck,
  accionCheck,
  tituloCheck,
}) {
  return (
    <div className="max-w-md flex-1 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
      <h2 className="flex items-center gap-2 font-semibold">
        {Icono && <Icono className="h-5 w-5" />}
        {titulo}
        <details className="relative ml-auto">
          <summary className="flex h-5 w-5 cursor-pointer list-none items-center justify-center rounded-full bg-slate-200 text-xs font-bold leading-none text-slate-600 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600">
            ?
          </summary>
          <div className="absolute right-0 z-10 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 text-xs font-normal normal-case text-slate-600 shadow-lg dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {descripcion}
          </div>
        </details>
      </h2>
      <div className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
        {meses.map((mes) => {
          const activo = mes[campoActivo];
          const marcado = campoCheck ? mes[campoCheck] : false;
          return (
            <div key={mes.mes} className="flex flex-col items-center gap-1">
              <form action={accion} className="w-full">
                <input type="hidden" name="mes" value={mes.mes} />
                <input type="hidden" name="anio" value={anio} />
                <input type="hidden" name="activoActual" value={activo ? "true" : "false"} />
                <button
                  className={`w-full rounded-md px-1.5 py-1 text-[11px] font-medium leading-tight text-white transition ${
                    activo ? "bg-green-600 hover:bg-green-700" : "bg-red-500 hover:bg-red-600"
                  }`}
                >
                  {NOMBRES_MESES[mes.mes - 1].slice(0, 3)}
                </button>
              </form>
              {campoCheck && (
                <form action={accionCheck}>
                  <input type="hidden" name="mes" value={mes.mes} />
                  <input type="hidden" name="anio" value={anio} />
                  <input type="hidden" name="activoActual" value={marcado ? "true" : "false"} />
                  <button
                    type="submit"
                    title={tituloCheck || "Permite adjuntar comprobante"}
                    className="flex items-center justify-center rounded border border-slate-300 p-0.5 hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700"
                  >
                    <input type="checkbox" checked={!!marcado} readOnly tabIndex={-1} className="h-3 w-3 accent-brand-600" />
                  </button>
                </form>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
