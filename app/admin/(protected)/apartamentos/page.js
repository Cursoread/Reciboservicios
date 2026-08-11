const repo = require("../../../../src/lib/repo");
import { actualizarApartamento, agregarTramo, eliminarTramo } from "../../../../src/lib/actions";

export default async function ApartamentosPage() {
  const apartamentos = await repo.getApartamentos();
  // Solo los periodos activados desde Ajustes → Apto (o el periodo actual,
  // que siempre se ve aunque no se haya tocado ese interruptor).
  const periodos = (await repo.getPeriodos()).filter((p) => p.activoApto || p.esActual);

  // Los tramos de ocupación se necesitan dentro de un render síncrono
  // (apartamentos.map -> periodos.map), así que se precalculan todos acá
  // antes de renderizar: tramosPorApto[apartamentoId][periodoId] = tramos[]
  const tramosPorApto = Object.fromEntries(
    await Promise.all(
      apartamentos.map(async (apto) => [
        apto.id,
        Object.fromEntries(
          await Promise.all(
            periodos.map(async (periodo) => [periodo.id, await repo.getOcupacionesDeApartamento(periodo.id, apto.id)])
          )
        ),
      ])
    )
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold">Apartamentos</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Edita el número de personas por defecto de cada apartamento y, si durante el mes cambia la
          cantidad de ocupantes, agrega un nuevo tramo desde "Ajustes mes" — el sistema recalcula
          automáticamente todos los recibos ya registrados de ese periodo.
        </p>
      </div>

      {periodos.length === 0 && (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          Aún no has creado un periodo de facturación. Ve al Dashboard para crear el primero.
        </p>
      )}

      <div className="grid gap-6">
        {apartamentos.map((apto) => (
          <details key={apto.id} className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800" open>
            <summary className="cursor-pointer list-none text-lg font-semibold">{apto.nombre}</summary>

            <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                {apto.familia && <p className="text-sm text-slate-500">Familia: {apto.familia}</p>}
              </div>
              <form action={actualizarApartamento} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="apartamentoId" value={apto.id} />
                <label className="flex flex-col gap-1 text-xs">
                  Familia
                  <input
                    name="familia"
                    defaultValue={apto.familia || ""}
                    placeholder="Apellido"
                    className="w-72 rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs">
                  Personas por defecto
                  <input name="personasBase" type="number" min="0" defaultValue={apto.personasBase} className="w-28 rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900" />
                </label>
                <button className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700 dark:bg-slate-600">
                  Guardar
                </button>
              </form>
            </div>

            {periodos.length > 0 && (
              <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-4 dark:border-slate-700">
                {periodos.map((periodo) => {
                  const tramos = tramosPorApto[apto.id][periodo.id];
                  return (
                    <details key={periodo.id} open={periodo.esActual}>
                      <summary className="cursor-pointer list-none rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white">
                        Habitado en {periodo.etiqueta}
                      </summary>

                      <div className="mt-3">
                        <table className="w-full text-sm">
                          <thead className="text-left text-slate-500">
                            <tr>
                              <th className="py-1 pr-3">Desde</th>
                              <th className="py-1 pr-3">Hasta</th>
                              <th className="py-1 pr-3">Personas</th>
                              <th className="py-1 pr-3">Nota</th>
                              <th className="py-1"></th>
                            </tr>
                          </thead>
                          <tbody>
                            {tramos.map((t) => (
                              <tr key={t.id} className="border-t border-slate-100 dark:border-slate-700">
                                <td className="py-1 pr-3">{t.fechaInicio}</td>
                                <td className="py-1 pr-3">{t.fechaFin}</td>
                                <td className="py-1 pr-3">{t.numPersonas}</td>
                                <td className="py-1 pr-3 text-slate-500">{t.nota || "—"}</td>
                                <td className="py-1">
                                  {tramos.length > 1 && (
                                    <form action={eliminarTramo}>
                                      <input type="hidden" name="tramoId" value={t.id} />
                                      <button className="text-xs text-red-600 hover:underline">Quitar</button>
                                    </form>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>

                        <details className="mt-3">
                          <summary className="cursor-pointer text-sm text-brand-700 dark:text-brand-500">
                            Ajustes mes
                          </summary>
                          <form action={agregarTramo} className="mt-3 flex flex-wrap items-end gap-2">
                            <input type="hidden" name="periodoId" value={periodo.id} />
                            <input type="hidden" name="apartamentoId" value={apto.id} />
                            <label className="flex flex-col gap-1 text-xs">
                              Desde
                              <input type="date" name="fechaInicio" required min={periodo.fechaInicio} max={periodo.fechaFin} defaultValue={periodo.fechaInicio} className="rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900" />
                            </label>
                            <label className="flex flex-col gap-1 text-xs">
                              Hasta
                              <input type="date" name="fechaFin" required min={periodo.fechaInicio} max={periodo.fechaFin} defaultValue={periodo.fechaFin} className="rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900" />
                            </label>
                            <label className="flex flex-col gap-1 text-xs">
                              Personas
                              <input type="number" name="numPersonas" min="0" required className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900" />
                            </label>
                            <label className="flex flex-col gap-1 text-xs">
                              Nota (opcional)
                              <input name="nota" placeholder="Ej: se mudaron 6 personas" className="w-52 rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900" />
                            </label>
                            <button className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700">
                              Agregar
                            </button>
                          </form>
                        </details>
                      </div>
                    </details>
                  );
                })}
              </div>
            )}
          </details>
        ))}
      </div>
    </div>
  );
}
