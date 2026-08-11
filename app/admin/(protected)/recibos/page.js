const repo = require("../../../../src/lib/repo");
const { formatoMoneda, esImagen } = require("../../../../src/lib/formato");
const { desglosarPersonasDias } = require("../../../../src/lib/calculo");
import Link from "next/link";
import { registrarRecibo, subirFactura } from "../../../../src/lib/actions";
import VisorImagen from "../../../../src/components/VisorImagen";
import FormularioFactura from "../../../../src/components/FormularioFactura";
import IconoAgua from "../../../../src/components/IconoAgua";
import IconoLuz from "../../../../src/components/IconoLuz";
import IconoGas from "../../../../src/components/IconoGas";

const SERVICIOS = [
  { tipo: "AGUA", etiqueta: "Agua", Icono: IconoAgua },
  { tipo: "LUZ", etiqueta: "Luz", Icono: IconoLuz },
  { tipo: "GAS", etiqueta: "Gas", Icono: IconoGas },
];

export default async function RecibosPage({ searchParams }) {
  const apartamentos = await repo.getApartamentos();
  const periodoIdSeleccionado = searchParams?.periodoId || null;
  // Solo los periodos activados desde Ajustes → Recibos (o el periodo
  // actual, que siempre se ve aunque no se haya tocado ese interruptor). Si
  // llegamos con un periodoId puntual (ej. desde el Dashboard) que no está
  // activado, lo mostramos igual, arriba de todo y abierto.
  let periodos = (await repo.getPeriodos()).filter((p) => p.activoRecibos || p.esActual);
  if (periodoIdSeleccionado && !periodos.some((p) => p.id === periodoIdSeleccionado)) {
    const extra = await repo.getPeriodoById(periodoIdSeleccionado);
    if (extra) periodos = [extra, ...periodos];
  }

  // Todo lo que antes se calculaba dentro de los .map() de renderizado (que
  // son funciones síncronas y no pueden usar await) se precalcula acá:
  // datosPorPeriodo[periodoId].porServicio[tipo] = { recibo, detalles }
  // donde cada detalle ya trae { personas, dias } de sus tramos de ocupación.
  const datosPorPeriodo = Object.fromEntries(
    await Promise.all(
      periodos.map(async (periodo) => {
        const porServicio = Object.fromEntries(
          await Promise.all(
            SERVICIOS.map(async ({ tipo }) => {
              const recibo = await repo.getReciboPorTipo(periodo.id, tipo);
              const detallesBase = recibo ? await repo.getDetallesDeRecibo(recibo.id) : [];
              const detalles = await Promise.all(
                detallesBase.map(async (d) => {
                  const tramos = await repo.getOcupacionesDeApartamento(periodo.id, d.apartamentoId);
                  const { personas, dias } = desglosarPersonasDias(tramos);
                  return { ...d, personas, dias };
                })
              );
              return [tipo, { recibo, detalles }];
            })
          )
        );
        return [periodo.id, { porServicio }];
      })
    )
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold">Recibos</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Registra el monto total de cada recibo. La cuota de cada apartamento se calcula
          automáticamente según sus persona-días (personas x días) dentro del periodo.
        </p>
      </div>

      {periodos.length === 0 ? (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          Todavía no hay ningún periodo activo. Actívalos desde Ajustes → Recibos.
        </p>
      ) : (
        periodos.map((periodo, idx) => {
          const abiertoPorDefecto =
            periodo.id === periodoIdSeleccionado ||
            (!periodoIdSeleccionado && (periodo.esActual || (idx === 0 && !periodos.some((p) => p.esActual))));
          return (
            <details key={periodo.id} className="flex flex-col gap-8" open={abiertoPorDefecto}>
              <summary className="cursor-pointer list-none text-lg font-semibold text-brand-700 dark:text-brand-500">
                Recibos — {periodo.etiqueta}
              </summary>

              {SERVICIOS.map(({ tipo, etiqueta, Icono }) => {
                const { recibo, detalles } = datosPorPeriodo[periodo.id].porServicio[tipo];
                return (
                  <div key={tipo} className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <Icono className="h-9 w-9 shrink-0" />
                        <h2 className="text-lg font-semibold">
                          RECIBO {etiqueta} {periodo.etiqueta}
                        </h2>
                      </div>
                      <form action={registrarRecibo} className="flex items-end gap-2">
                        <input type="hidden" name="periodoId" value={periodo.id} />
                        <input type="hidden" name="tipoServicio" value={tipo} />
                        <label className="flex flex-col gap-1 text-xs">
                          Monto total del recibo
                          <input
                            name="montoTotal"
                            type="number"
                            min="0"
                            step="1"
                            required
                            defaultValue={recibo?.montoTotal}
                            className="w-40 rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900"
                          />
                        </label>
                        <button className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700">
                          {recibo ? "Actualizar" : "Registrar"}
                        </button>
                      </form>
                    </div>

                    {recibo && (
                      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-sm dark:border-slate-700">
                        {recibo.facturaUrl ? (
                          <>
                            {esImagen(recibo.facturaUrl) ? (
                              <VisorImagen src={recibo.facturaUrl} alt={`Factura ${etiqueta}`} />
                            ) : (
                              <a
                                href={recibo.facturaUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg bg-[#1e3a8a] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1e40af]"
                              >
                                Visualizar
                              </a>
                            )}
                            <a
                              href={recibo.facturaUrl}
                              download
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700"
                            >
                              Descargar
                            </a>
                          </>
                        ) : (
                          <span className="text-xs text-slate-500">Todavía no has cargado la factura de este servicio.</span>
                        )}
                        <FormularioFactura reciboId={recibo.id} facturaUrl={recibo.facturaUrl} accion={subirFactura} />
                      </div>
                    )}

                    {detalles.length > 0 && (
                      <table className="mt-4 w-full text-sm">
                        <thead className="text-left text-slate-500">
                          <tr>
                            <th className="py-1 pr-3">Apartamento</th>
                            <th className="py-1 pr-3">Personas</th>
                            <th className="py-1 pr-3">Días</th>
                            <th className="py-1 pr-3">Proporción</th>
                            <th className="py-1 pr-3">A pagar</th>
                          </tr>
                        </thead>
                        <tbody>
                          {detalles.map((d) => {
                            const { personas, dias } = d;
                            return (
                              <tr key={d.id} className="border-t border-slate-100 dark:border-slate-700">
                                <td className="py-1 pr-3">{d.apartamento?.nombre}</td>
                                <td className="py-1 pr-3">{personas}</td>
                                <td className="py-1 pr-3">{dias}</td>
                                <td className="py-1 pr-3">{(d.proporcion * 100).toFixed(2)}%</td>
                                <td className="py-1 pr-3 font-medium">{formatoMoneda(d.montoAPagar)}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                );
              })}

              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
                <h2 className="mb-3 text-lg font-semibold">Exportar recibo por apartamento</h2>
                <ul className="flex flex-wrap gap-3">
                  {apartamentos.map((apto) => (
                    <li key={apto.id}>
                      <Link
                        href={`/admin/recibos/imprimir?periodoId=${periodo.id}&apartamentoId=${apto.id}`}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700"
                        target="_blank"
                      >
                        {apto.nombre} · Ver / Imprimir PDF
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          );
        })
      )}
    </div>
  );
}
