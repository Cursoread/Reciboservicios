const repo = require("../../../../src/lib/repo");
const { formatoMoneda, colorServicio } = require("../../../../src/lib/formato");
import GraficoBarras from "../../../../src/components/GraficoBarras";

const ORDEN_SERVICIOS = ["AGUA", "LUZ", "GAS"];
const COLOR_BARRA = {
  AGUA: "#06b6d4",
  LUZ: "#3b82f6",
  GAS: "#f59e0b",
};

export default async function ConsumosPage() {
  const historico = await repo.getHistoricoServicios();
  const servicios = [...new Set(historico.flatMap((h) => Object.keys(h.montos)))].sort(
    (a, b) => ORDEN_SERVICIOS.indexOf(a) - ORDEN_SERVICIOS.indexOf(b)
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold">Consumos</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Un dashboard por servicio: cada gráfica muestra solo Agua, solo Luz o solo Gas, mes a mes.
        </p>
      </div>

      {historico.length === 0 ? (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          Todavía no hay recibos registrados en ningún periodo.
        </p>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-3">
            {servicios.map((servicio) => {
              const datosServicio = historico
                .filter((h) => h.montos[servicio] !== undefined)
                .map((h) => ({ etiqueta: h.periodo.etiqueta, valor: h.montos[servicio] }));
              const total = datosServicio.reduce((acc, d) => acc + d.valor, 0);
              const promedio = datosServicio.length > 0 ? total / datosServicio.length : 0;

              return (
                <div key={servicio} className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 font-semibold">
                      <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: COLOR_BARRA[servicio] }}></span>
                      {servicio}
                    </h2>
                    <span className={`rounded-full px-2 py-0.5 text-xs ${colorServicio(servicio)}`}>
                      Prom. {formatoMoneda(promedio)}/mes
                    </span>
                  </div>

                  {datosServicio.length === 0 ? (
                    <p className="text-sm text-slate-500">Sin datos todavía.</p>
                  ) : (
                    <GraficoBarras datos={datosServicio} formatoValor={formatoMoneda} color={COLOR_BARRA[servicio]} alto={220} />
                  )}

                  <p className="mt-3 text-right text-sm text-slate-500 dark:text-slate-400">
                    Total histórico: <span className="font-semibold text-slate-700 dark:text-slate-200">{formatoMoneda(total)}</span>
                  </p>
                </div>
              );
            })}
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 text-left dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">Periodo</th>
                  {servicios.map((s) => (
                    <th key={s} className={`px-4 py-3 ${colorServicio(s)}`}>{s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {historico.map((h) => (
                  <tr key={h.periodo.id} className="border-b border-slate-100 last:border-0 dark:border-slate-700">
                    <td className="px-4 py-3 font-medium">{h.periodo.etiqueta}</td>
                    {servicios.map((s) => (
                      <td key={s} className={`px-4 py-3 ${colorServicio(s)}`}>
                        {h.montos[s] !== undefined ? formatoMoneda(h.montos[s]) : "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
