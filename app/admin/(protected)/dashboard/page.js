import Link from "next/link";
const repo = require("../../../../src/lib/repo");
const { formatoMoneda, colorServicio } = require("../../../../src/lib/formato");
import GraficoBarras from "../../../../src/components/GraficoBarras";
import { crearPeriodo, marcarPago } from "../../../../src/lib/actions";

export default async function DashboardPage({ searchParams }) {
  const periodos = await repo.getPeriodos();
  const periodo = searchParams?.periodoId ? await repo.getPeriodoById(searchParams.periodoId) : await repo.getPeriodoActual();
  const hoy = new Date().toISOString().slice(0, 10);

  if (!periodo) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800">
        <h1 className="text-xl font-semibold">Aún no hay ningún periodo de facturación</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Crea el primer periodo (30 días calendario) para empezar a registrar recibos.</p>
        <form action={crearPeriodo} className="mx-auto mt-6 flex max-w-xs flex-col gap-3">
          <label className="flex flex-col gap-1 text-left text-sm">
            Fecha de inicio del periodo
            <input type="date" name="fechaInicio" required defaultValue={hoy} className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900" />
          </label>
          <button className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">Crear periodo</button>
        </form>
      </div>
    );
  }

  const resumen = await repo.resumenPeriodo(periodo.id);

  const datosServicio = resumen.porServicio.map((s) => ({ etiqueta: s.tipoServicio, valor: s.montoTotal }));

  // Estado del mes anterior por apartamento, para el indicador de mora histórica.
  const periodoAnterior = await repo.getPeriodoAnterior(periodo.id);
  const alDiaAnteriorPorApto = {};
  if (periodoAnterior) {
    const resumenAnterior = await repo.resumenPeriodo(periodoAnterior.id);
    for (const fila of resumenAnterior.porApartamento) {
      alDiaAnteriorPorApto[fila.apartamento.id] = fila.alDia;
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard — {periodo.etiqueta}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Periodo del {periodo.fechaInicio} al {periodo.fechaFin} (30 días calendario)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <details className="relative">
            <summary className="cursor-pointer list-none rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700">
              + Nuevo periodo
            </summary>
            <form action={crearPeriodo} className="absolute right-0 z-10 mt-2 flex w-64 flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-700 dark:bg-slate-800">
              <label className="flex flex-col gap-1 text-xs">
                Fecha de inicio (30 días calendario)
                <input type="date" name="fechaInicio" required defaultValue={hoy} className="rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900" />
              </label>
              <button className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700">Crear</button>
            </form>
          </details>
          <Link href={`/admin/recibos?periodoId=${periodo.id}`} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Registrar / ver recibos
          </Link>
        </div>
      </div>

      {periodos.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {periodos.map((p) => (
            <Link
              key={p.id}
              href={`/admin/dashboard?periodoId=${p.id}`}
              className={`rounded-full border px-3 py-1 text-xs ${p.id === periodo.id ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-700/20 dark:text-brand-300" : "border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-300"}`}
            >
              {p.etiqueta}
            </Link>
          ))}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
          <p className="text-sm text-slate-500 dark:text-slate-400">Total recaudado</p>
          <p className="mt-1 text-3xl font-bold text-emerald-600">{formatoMoneda(resumen.totalRecaudado)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
          <p className="text-sm text-slate-500 dark:text-slate-400">Total pendiente</p>
          <p className="mt-1 text-3xl font-bold text-amber-600">{formatoMoneda(resumen.totalPendiente)}</p>
        </div>
      </div>

      {datosServicio.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
          <h2 className="mb-4 font-semibold">Monto por servicio</h2>
          <GraficoBarras datos={datosServicio} formatoValor={formatoMoneda} />
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 text-left dark:border-slate-700">
            <tr>
              <th className="px-4 py-3">Apartamento</th>
              {periodoAnterior && <th className="px-4 py-3">Mes ant.</th>}
              {resumen.serviciosPresentes.map((servicio) => (
                <th key={servicio} className={`px-4 py-3 ${colorServicio(servicio)}`}>{servicio}</th>
              ))}
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Pendiente</th>
              <th className="px-4 py-3">Total del mes</th>
            </tr>
          </thead>
          <tbody>
            {resumen.porApartamento.map((fila) => (
              <tr key={fila.apartamento.id} className="border-b border-slate-100 last:border-0 dark:border-slate-700">
                <td className="px-4 py-3 font-medium">
                  <div className="flex items-center gap-2">
                    <span>{fila.apartamento.nombre}</span>
                    {fila.variacionOcupacion && (
                      <span
                        title={`Varió la cantidad de personas dentro del mes: ${fila.detalleTramos}`}
                        className="inline-flex cursor-help items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                      >
                        ⇅ cambio de personas
                      </span>
                    )}
                  </div>
                </td>
                {periodoAnterior && (
                  <td className="px-4 py-3">
                    {alDiaAnteriorPorApto[fila.apartamento.id] ? (
                      <span
                        title={`Al día en ${periodoAnterior.etiqueta}`}
                        className="inline-block h-3.5 w-3.5 rounded-full bg-green-500"
                      ></span>
                    ) : (
                      <span
                        title={`Quedó en mora en ${periodoAnterior.etiqueta}`}
                        className="inline-block h-3.5 w-3.5 rounded-full bg-red-500"
                      ></span>
                    )}
                  </td>
                )}
                {resumen.serviciosPresentes.map((servicio) => {
                  const info = fila.montosPorServicio[servicio];
                  return (
                    <td key={servicio} className={`px-4 py-3 ${colorServicio(servicio)}`}>
                      {info ? (
                        <div className="flex w-full items-center justify-between gap-3">
                          <span>{formatoMoneda(info.monto)}</span>
                          <form action={marcarPago}>
                            <input type="hidden" name="detalleId" value={info.detalleId} />
                            <input type="hidden" name="estadoActual" value={info.pagado ? "PAGADO" : "PENDIENTE"} />
                            <input type="hidden" name="monto" value={info.monto} />
                            <button
                              type="submit"
                              title={info.pagado ? "Pagado — clic para marcar pendiente" : "Pendiente — clic para marcar pagado"}
                              className={`flex h-5 w-5 items-center justify-center rounded text-xs font-bold text-white transition hover:opacity-80 ${info.pagado ? "bg-emerald-500" : "bg-red-500"}`}
                            >
                              {info.pagado ? "✓" : "✗"}
                            </button>
                          </form>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                  );
                })}
                <td className="px-4 py-3">
                  {fila.alDia ? (
                    <span className="inline-block rounded-full bg-green-600 px-3 py-1 text-xs font-semibold text-white">Al día</span>
                  ) : (
                    <span title="Pendiente algún servicio por pagar" className="inline-block h-5 w-16 rounded-full bg-pink-300 dark:bg-pink-900/60"></span>
                  )}
                </td>
                <td className="px-4 py-3 text-amber-600">{formatoMoneda(fila.pendiente)}</td>
                <td className="px-4 py-3">{formatoMoneda(fila.total)}</td>
              </tr>
            ))}
            {resumen.serviciosPresentes.length > 0 && (
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-medium dark:border-slate-600 dark:bg-slate-900/40">
                <td className="px-4 py-3">Costo x persona/mes</td>
                {periodoAnterior && <td className="px-4 py-3"></td>}
                {resumen.serviciosPresentes.map((servicio) => (
                  <td key={servicio} className={`px-4 py-3 ${colorServicio(servicio)}`}>
                    {formatoMoneda(resumen.costoPorPersonaMes[servicio])}
                  </td>
                ))}
                <td className="px-4 py-3" colSpan={3}></td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
