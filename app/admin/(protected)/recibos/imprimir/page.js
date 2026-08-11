const repo = require("../../../../../src/lib/repo");
const { formatoMoneda } = require("../../../../../src/lib/formato");
const { desglosarPersonasDias } = require("../../../../../src/lib/calculo");
import BotonImprimir from "../../../../../src/components/BotonImprimir";

export default async function ImprimirReciboPage({ searchParams }) {
  const periodoId = searchParams?.periodoId;
  const apartamentoId = searchParams?.apartamentoId;

  const periodo = await repo.getPeriodoById(periodoId);
  const apto = await repo.getApartamentoById(apartamentoId);

  if (!periodo || !apto) {
    return <main className="p-8">No se encontró el periodo o el apartamento indicado.</main>;
  }

  const cuotas = await repo.getCuotasDeApartamento(periodo.id, apto.id);
  const total = cuotas.reduce((acc, c) => acc + (c.detalle?.montoAPagar || 0), 0);
  const tramos = await repo.getOcupacionesDeApartamento(periodo.id, apto.id);
  const { personas, dias } = desglosarPersonasDias(tramos);

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="no-imprimir mb-6 flex justify-between">
        <a href="/admin/recibos" className="text-sm text-slate-500 hover:underline">← Volver</a>
        <BotonImprimir />
      </div>

      <div className="rounded-xl border border-slate-300 p-8">
        <h1 className="text-xl font-bold">Recibo de servicios públicos</h1>
        <p className="text-sm text-slate-600">Edificio residencial — {periodo.etiqueta} ({periodo.fechaInicio} a {periodo.fechaFin})</p>
        <p className="mt-4 font-semibold">{apto.nombre} <span className="font-normal text-slate-500">({apto.codigo})</span></p>

        <table className="mt-6 w-full text-sm">
          <thead className="border-b border-slate-300 text-left">
            <tr>
              <th className="py-2">Servicio</th>
              <th className="py-2">Personas</th>
              <th className="py-2">Días</th>
              <th className="py-2">Proporción</th>
              <th className="py-2">Monto a pagar</th>
            </tr>
          </thead>
          <tbody>
            {cuotas.map((c) => (
              <tr key={c.recibo.id} className="border-b border-slate-100">
                <td className="py-2">{c.recibo.tipoServicio}</td>
                <td className="py-2">{personas || "—"}</td>
                <td className="py-2">{dias || "—"}</td>
                <td className="py-2">{c.detalle ? (c.detalle.proporcion * 100).toFixed(2) + "%" : "—"}</td>
                <td className="py-2">{formatoMoneda(c.detalle?.montoAPagar)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-4 text-right text-lg font-bold">Total: {formatoMoneda(total)}</p>

        <p className="mt-6 text-xs text-slate-500">
          Generado automáticamente. La cuota se calcula proporcionalmente según los persona-días
          (personas x días) de cada apartamento dentro del periodo de facturación.
        </p>
      </div>
    </main>
  );
}
