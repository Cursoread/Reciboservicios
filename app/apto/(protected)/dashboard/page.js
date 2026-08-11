const repo = require("../../../../src/lib/repo");
const { formatoMoneda, esImagen } = require("../../../../src/lib/formato");
import Link from "next/link";
import { getSesionApto } from "../../../../src/lib/session";
import { subirComprobante } from "../../../../src/lib/actions";
import GraficoConsumos from "../../../../src/components/GraficoConsumos";
import VisorImagen from "../../../../src/components/VisorImagen";

const ORDEN_SERVICIOS = ["AGUA", "LUZ", "GAS"];

/** Tarjeta con el detalle de cuotas (Agua/Luz/Gas) de un periodo. Se reutiliza
 * tanto para el cuadro de pago del mes actual como para el historial. */
function TarjetaPeriodo({ periodo, cuotas, esActual }) {
  const total = cuotas.reduce((acc, c) => acc + (c.detalle?.montoAPagar || 0), 0);
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
      <h2 className="font-semibold">
        {periodo.etiqueta}{" "}
        {esActual && (
          <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs text-brand-700 dark:bg-brand-700/30 dark:text-brand-300">
            Mes actual
          </span>
        )}
      </h2>

      {cuotas.length === 0 && <p className="mt-2 text-sm text-slate-500">Aún no hay recibos registrados para este periodo.</p>}

      <div className="mt-3 flex flex-col gap-2">
        {cuotas.map((c) => {
          const estado = c.pago?.estado || "PENDIENTE";
          const pagado = estado === "PAGADO" || estado === "APROBADO";
          const yaEnviado = !!c.pago?.comprobanteUrl;
          return (
            <div key={c.recibo.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2 dark:border-slate-700">
              {/* El nombre del servicio ES el enlace a la factura cargada por
                  el admin (mismo efecto de zoom que Visualizar en comprobantes). */}
              {c.recibo.facturaUrl ? (
                esImagen(c.recibo.facturaUrl) ? (
                  <VisorImagen src={c.recibo.facturaUrl} alt={`Factura ${c.recibo.tipoServicio}`} label={c.recibo.tipoServicio} />
                ) : (
                  <a
                    href={c.recibo.facturaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-brand-700 hover:underline dark:text-brand-500"
                    title="Ver factura cargada por el administrador"
                  >
                    {c.recibo.tipoServicio}
                  </a>
                )
              ) : (
                <Link
                  href={`/apto/factura?periodoId=${periodo.id}&servicio=${c.recibo.tipoServicio}`}
                  target="_blank"
                  className="font-medium text-brand-700 hover:underline dark:text-brand-500"
                  title="El admin aún no cargó la factura — ver el detalle calculado"
                >
                  {c.recibo.tipoServicio}
                </Link>
              )}
              <span className="font-medium">{formatoMoneda(c.detalle?.montoAPagar)}</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${pagado ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300" : "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300"}`}>
                {estado}
              </span>

              {esActual && !yaEnviado && c.detalle && (
                <details className="w-full">
                  <summary className="cursor-pointer text-xs text-brand-700 dark:text-brand-500">Subir comprobante de pago</summary>
                  <form action={subirComprobante} className="mt-2 flex flex-wrap items-end gap-2">
                    <input type="hidden" name="detalleId" value={c.detalle.id} />
                    <label className="flex flex-col gap-1 text-xs">
                      Referencia (opcional)
                      <input name="referencia" placeholder="Nro. de transacción" className="rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900" />
                    </label>
                    <label className="flex flex-col gap-1 text-xs">
                      Archivo (opcional)
                      <input type="file" name="archivo" className="text-xs" />
                    </label>
                    <button className="rounded-lg bg-pink-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-pink-600">
                      Enviar
                    </button>
                  </form>
                </details>
              )}
              {esActual && yaEnviado && (
                <span className="rounded-lg bg-[#1e3a8a] px-3 py-1.5 text-xs font-medium text-white">Enviado</span>
              )}
              {c.pago?.comprobanteUrl && !c.pago.ocultoParaApto && (
                <div className="flex w-full flex-wrap items-center gap-2 text-xs text-slate-500">
                  {c.pago.comprobanteUrl.startsWith("/uploads/") ? (
                    <>
                      {esImagen(c.pago.comprobanteUrl) ? (
                        <VisorImagen src={c.pago.comprobanteUrl} alt={`Comprobante ${c.recibo.tipoServicio}`} />
                      ) : (
                        <a
                          href={c.pago.comprobanteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg bg-[#1e3a8a] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1e40af]"
                        >
                          Visualizar
                        </a>
                      )}
                      {c.pago.descargaHabilitada && (
                        <a
                          href={c.pago.comprobanteUrl}
                          download
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700"
                        >
                          Descargar
                        </a>
                      )}
                    </>
                  ) : (
                    <span>Comprobante: {c.pago.comprobanteUrl}</span>
                  )}
                  {c.pago.fechaSubidaComprobante && <span>Enviado el {c.pago.fechaSubidaComprobante}</span>}
                  {c.pago.comentarioAdmin && (
                    <p className="mt-1 rounded-lg bg-amber-50 px-2 py-1 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      Nota de la administración: {c.pago.comentarioAdmin}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {cuotas.length > 0 && <p className="mt-3 text-right font-bold">Total: {formatoMoneda(total)}</p>}
    </div>
  );
}

export default async function AptoDashboardPage() {
  const sesion = getSesionApto();
  const apto = await repo.getApartamentoById(sesion.apartamentoId);
  const periodo = await repo.getPeriodoActual();
  const historial = await repo.historialDeApartamento(apto.id);

  const actual = historial[0];
  const anteriores = historial.slice(1);
  // Total bruto del mes (los 3 servicios) y total realmente pendiente: al
  // aprobar un comprobante, su monto se descuenta de lo que se muestra como
  // "Total a pagar" — ya no cuenta como deuda.
  const totalBrutoActual = actual ? actual.cuotas.reduce((acc, c) => acc + (c.detalle?.montoAPagar || 0), 0) : 0;
  const totalActual = actual
    ? actual.cuotas.reduce((acc, c) => {
        const aprobado = c.pago?.estado === "PAGADO" || c.pago?.estado === "APROBADO";
        return acc + (aprobado ? 0 : c.detalle?.montoAPagar || 0);
      }, 0)
    : 0;
  const alDiaActual =
    actual && actual.cuotas.length > 0 && actual.cuotas.every((c) => c.pago?.estado === "PAGADO" || c.pago?.estado === "APROBADO");

  const historico = await repo.getHistoricoServicios();
  const serviciosHistorico = [...new Set(historico.flatMap((h) => Object.keys(h.montos)))].sort(
    (a, b) => ORDEN_SERVICIOS.indexOf(a) - ORDEN_SERVICIOS.indexOf(b)
  );
  const datosGrafico = historico.map((h) => ({ etiqueta: h.periodo.etiqueta, valores: h.montos }));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold">{apto.nombre}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {periodo ? `Periodo actual: ${periodo.etiqueta}` : "Aún no hay un periodo de facturación activo."}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Izquierda: cuadro de pago del mes actual */}
        <div className="flex flex-col gap-4">
          {actual && actual.cuotas.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">Total a pagar — {actual.periodo.etiqueta}</p>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <p className="text-3xl font-bold">{formatoMoneda(totalActual)}</p>
                {alDiaActual ? (
                  <span className="inline-block rounded-full bg-green-600 px-3 py-1 text-xs font-semibold text-white">Al día</span>
                ) : (
                  <span className="inline-block rounded-full bg-pink-300 px-3 py-1 text-xs font-semibold text-pink-900 dark:bg-pink-900/60 dark:text-pink-200">
                    Pendiente
                  </span>
                )}
              </div>
              {totalActual !== totalBrutoActual && (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  De un total de {formatoMoneda(totalBrutoActual)}; ya se descontó lo aprobado/pagado.
                </p>
              )}
            </div>
          )}
          {actual && <TarjetaPeriodo periodo={actual.periodo} cuotas={actual.cuotas} esActual />}
        </div>

        {/* Derecha: gráfica de consumo mes a mes */}
        <div>
          {datosGrafico.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
              <h2 className="mb-4 font-semibold">Consumo mes a mes por servicio</h2>
              <GraficoConsumos datos={datosGrafico} servicios={serviciosHistorico} formatoValor={formatoMoneda} />
            </div>
          )}
        </div>
      </div>

      {anteriores.length > 0 && (
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Historial</h2>
          {anteriores.map(({ periodo: p, cuotas }) => (
            <TarjetaPeriodo key={p.id} periodo={p} cuotas={cuotas} esActual={false} />
          ))}
        </div>
      )}

      {historial.length === 0 && <p className="text-sm text-slate-500">Todavía no hay periodos de facturación.</p>}
    </div>
  );
}