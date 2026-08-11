const repo = require("../../../../src/lib/repo");
const { formatoMoneda, esImagen } = require("../../../../src/lib/formato");
import { actualizarComprobante, aprobarComprobante } from "../../../../src/lib/actions";
import VisorImagen from "../../../../src/components/VisorImagen";

/** Agrupa las filas por apartamento (piso), en el mismo orden en que aparece
 * cada uno en el edificio, para poder navegar directo a un piso. */
function agruparPorApartamento(filas) {
  const grupos = new Map();
  for (const fila of filas) {
    const key = fila.apartamento?.id || "sin-apartamento";
    if (!grupos.has(key)) grupos.set(key, { apartamento: fila.apartamento, filas: [] });
    grupos.get(key).filas.push(fila);
  }
  return [...grupos.values()].sort(
    (a, b) =>
      (a.apartamento?.piso ?? 99) - (b.apartamento?.piso ?? 99) ||
      (a.apartamento?.codigo || "").localeCompare(b.apartamento?.codigo || "")
  );
}

export default async function ComprobantesPage() {
  // Solo los periodos activados desde Ajustes → Recibos (o el periodo
  // actual, que siempre se ve aunque no se haya tocado ese interruptor), y
  // todas sus cuotas, hayan subido comprobante o no — así siempre aparecen
  // los 5 apartamentos y todos los meses activos, no solo los que ya tienen
  // algo subido.
  const periodos = (await repo.getPeriodos()).filter((p) => p.activo || p.esActual);
  const todasLasFilas = await repo.listarCuotasCobros();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold">Cobros</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Historial de comprobantes por apartamento, mes a mes. Puedes verlos, descargarlos, aprobar el
          pago, dejar un comentario y controlar si el apartamento puede seguir viéndolos.
        </p>
      </div>

      {periodos.length === 0 ? (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          Todavía no hay ningún periodo activo. Actívalos desde Ajustes → Recibos.
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {periodos.map((periodo, idx) => {
            const filasPeriodo = todasLasFilas.filter((f) => f.periodo?.id === periodo.id);
            const grupos = agruparPorApartamento(filasPeriodo);
            const prefijo = periodo.id;
            const abiertoPorDefecto = periodo.esActual || (idx === 0 && !periodos.some((p) => p.esActual));
            return (
              <details key={prefijo} className="flex flex-col gap-6" open={abiertoPorDefecto}>
                <summary className="cursor-pointer list-none text-lg font-semibold text-brand-700 dark:text-brand-500">
                  Servicios públicos {periodo.etiqueta}
                </summary>

                {filasPeriodo.length === 0 ? (
                  <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    Todavía no hay recibos registrados para este periodo.
                  </p>
                ) : (
                  <>
                    {grupos.length > 1 && (
                      <nav className="flex flex-wrap gap-2">
                        {grupos.map(({ apartamento }) => (
                          <a
                            key={apartamento?.id || "sin-apartamento"}
                            href={`#piso-${prefijo}-${apartamento?.codigo || "na"}`}
                            className="rounded-full border border-slate-300 px-3 py-1 text-xs text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                          >
                            {apartamento?.nombre || "Sin apartamento"}
                          </a>
                        ))}
                      </nav>
                    )}

                    <div className="flex flex-col gap-8">
                      {grupos.map(({ apartamento, filas: filasGrupo }) => (
                        <details
                          key={apartamento?.id || "sin-apartamento"}
                          id={`piso-${prefijo}-${apartamento?.codigo || "na"}`}
                          className="flex flex-col gap-4 scroll-mt-24"
                          open
                        >
                          <summary className="cursor-pointer list-none rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white">
                            {apartamento?.nombre || "Sin apartamento"}
                          </summary>

                          {filasGrupo.map(({ pago, detalle, recibo, periodo: periodoFila }) => {
                            const estado = pago?.estado || "PENDIENTE";
                            const esArchivo = pago?.comprobanteUrl && pago.comprobanteUrl.startsWith("/uploads/");
                            const imagen = esArchivo && esImagen(pago.comprobanteUrl);
                            return (
                              <div key={detalle.id} className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                  <div>
                                    <h2 className="font-semibold">
                                      {recibo?.tipoServicio || "—"} · {periodoFila?.etiqueta || "—"}
                                    </h2>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                      Monto: {formatoMoneda(detalle?.montoAPagar)} · Estado: {estado}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                      {pago?.fechaSubidaComprobante ? `Subido el ${pago.fechaSubidaComprobante}` : "Aún no ha subido comprobante"}
                                      {pago?.fechaPago ? ` · Marcado como pagado el ${pago.fechaPago}` : ""}
                                    </p>
                                  </div>
                                  <div className="flex flex-col items-end gap-1 text-xs">
                                    {pago?.ocultoParaApto && (
                                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                                        Oculto para el apartamento
                                      </span>
                                    )}
                                    {esArchivo && !pago.descargaHabilitada && (
                                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                                        Descarga deshabilitada
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                                  {esArchivo ? (
                                    <>
                                      {imagen ? (
                                        <VisorImagen src={pago.comprobanteUrl} alt={`Comprobante ${apartamento?.nombre || ""}`} />
                                      ) : (
                                        <a
                                          href={pago.comprobanteUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700"
                                        >
                                          Visualizar
                                        </a>
                                      )}
                                      {pago.descargaHabilitada ? (
                                        <a
                                          href={pago.comprobanteUrl}
                                          download
                                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700"
                                        >
                                          Descargar
                                        </a>
                                      ) : (
                                        <span className="rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs text-slate-400 dark:border-slate-600">
                                          Descarga deshabilitada
                                        </span>
                                      )}
                                    </>
                                  ) : pago?.comprobanteUrl ? (
                                    <span className="text-slate-500">{pago.comprobanteUrl}</span>
                                  ) : (
                                    <span className="text-xs italic text-slate-400">Sin comprobante subido</span>
                                  )}

                                  <form action={aprobarComprobante}>
                                    <input type="hidden" name="detalleId" value={detalle.id} />
                                    <input type="hidden" name="estadoActual" value={estado} />
                                    <button
                                      className={`rounded-lg px-3 py-1.5 text-xs font-medium text-white ${
                                        estado === "APROBADO" ? "bg-green-600 hover:bg-green-700" : "bg-pink-500 hover:bg-pink-600"
                                      }`}
                                    >
                                      {estado === "APROBADO" ? "Aprobado" : "Desaprobado"}
                                    </button>
                                  </form>

                                  {esArchivo && (
                                    <form action={actualizarComprobante}>
                                      <input type="hidden" name="detalleId" value={detalle.id} />
                                      <input type="hidden" name="descargaHabilitada" value={pago.descargaHabilitada ? "false" : "true"} />
                                      <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700">
                                        {pago.descargaHabilitada ? "Deshabilitar" : "Habilitar"}
                                      </button>
                                    </form>
                                  )}

                                  <form action={actualizarComprobante}>
                                    <input type="hidden" name="detalleId" value={detalle.id} />
                                    <input type="hidden" name="ocultoParaApto" value={pago?.ocultoParaApto ? "false" : "true"} />
                                    <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700">
                                      {pago?.ocultoParaApto ? "Mostrar" : "Ocultar"}
                                    </button>
                                  </form>
                                </div>

                                <form action={actualizarComprobante} className="mt-4 flex flex-col gap-2">
                                  <input type="hidden" name="detalleId" value={detalle.id} />
                                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                    Comentario (ej: "queda pendiente $5.000 de una llave")
                                  </label>
                                  <textarea
                                    name="comentarioAdmin"
                                    defaultValue={pago?.comentarioAdmin || ""}
                                    rows={2}
                                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
                                  />
                                  <button className="self-start rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700 dark:bg-slate-600">
                                    Guardar comentario
                                  </button>
                                </form>
                              </div>
                            );
                          })}
                        </details>
                      ))}
                    </div>
                  </>
                )}
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
}
