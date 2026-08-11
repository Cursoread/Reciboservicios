const repo = require("../../../../src/lib/repo");
const { formatoMoneda } = require("../../../../src/lib/formato");
import { getSesionApto } from "../../../../src/lib/session";
import BotonImprimir from "../../../../src/components/BotonImprimir";

/**
 * Factura de un servicio (o de todos, si no se indica cuál) para el mes
 * elegido. Vive dentro de apto/(protected), así que ya está protegida por
 * la sesión del apartamento; además usamos siempre sesion.apartamentoId (no
 * un id que venga por la URL) para que un apartamento nunca pueda ver la
 * factura de otro.
 */
export default function FacturaAptoPage({ searchParams }) {
  const sesion = getSesionApto();
  const apto = repo.getApartamentoById(sesion.apartamentoId);

  const periodoId = searchParams?.periodoId;
  const servicioFiltro = searchParams?.servicio;
  const periodo = periodoId ? repo.getPeriodoById(periodoId) : repo.getPeriodoActual();

  if (!periodo) {
    return <main className="p-8">No se encontró el periodo indicado.</main>;
  }

  const cuotas = repo.getCuotasDeApartamento(periodo.id, apto.id);
  const cuotasAMostrar = servicioFiltro ? cuotas.filter((c) => c.recibo.tipoServicio === servicioFiltro) : cuotas;
  const total = cuotasAMostrar.reduce((acc, c) => acc + (c.detalle?.montoAPagar || 0), 0);

  return (
    <main className="mx-auto max-w-2xl px-6 py-6">
      <div className="no-imprimir mb-6 flex justify-between">
        <a href="/apto/dashboard" className="text-sm text-slate-500 hover:underline">← Volver</a>
        <BotonImprimir />
      </div>

      <div className="rounded-xl border border-slate-300 p-8 dark:border-slate-600">
        <h1 className="text-xl font-bold">Factura de servicios públicos</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Edificio residencial — {periodo.etiqueta} ({periodo.fechaInicio} a {periodo.fechaFin})
        </p>
        <p className="mt-4 font-semibold">
          {apto.nombre} <span className="font-normal text-slate-500">({apto.codigo})</span>
        </p>

        <table className="mt-6 w-full text-sm">
          <thead className="border-b border-slate-300 text-left dark:border-slate-600">
            <tr>
              <th className="py-2">Servicio</th>
              <th className="py-2">Persona-días</th>
              <th className="py-2">Proporción</th>
              <th className="py-2">Monto a pagar</th>
              <th className="py-2">Estado</th>
            </tr>
          </thead>
          <tbody>
            {cuotasAMostrar.map((c) => (
              <tr key={c.recibo.id} className="border-b border-slate-100 dark:border-slate-700">
                <td className="py-2">{c.recibo.tipoServicio}</td>
                <td className="py-2">{c.detalle?.personaDias ?? "—"}</td>
                <td className="py-2">{c.detalle ? (c.detalle.proporcion * 100).toFixed(2) + "%" : "—"}</td>
                <td className="py-2">{formatoMoneda(c.detalle?.montoAPagar)}</td>
                <td className="py-2">{c.pago?.estado || "PENDIENTE"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-4 text-right text-lg font-bold">Total: {formatoMoneda(total)}</p>

        <p className="mt-6 text-xs text-slate-500">
          Generado automáticamente. La cuota se calcula proporcionalmente según los persona-días
          (personas x días) dentro del periodo de facturación.
        </p>
      </div>
    </main>
  );
}
