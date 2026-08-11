const repo = require("../../../../../src/lib/repo");
const { formatoMoneda } = require("../../../../../src/lib/formato");
import BotonImprimir from "../../../../../src/components/BotonImprimir";

function formatoFechaLarga(fechaStr) {
  if (!fechaStr) return "—";
  const [y, m, d] = fechaStr.split("-").map(Number);
  const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  return `${d} de ${meses[m - 1]} de ${y}`;
}

export default function CertificadoEstadoPage({ searchParams }) {
  const apartamentoId = searchParams?.apartamentoId;
  const apto = repo.getApartamentoById(apartamentoId);

  if (!apto) {
    return <main className="p-8">No se encontró el apartamento indicado.</main>;
  }

  const estado = repo.getEstadoCuentaApartamento(apto.id);
  const hoy = formatoFechaLarga(new Date().toISOString().slice(0, 10));

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="no-imprimir mb-6 flex justify-between">
        <a href="/admin/documentos" className="text-sm text-slate-500 hover:underline">← Volver</a>
        <BotonImprimir />
      </div>

      <div className="rounded-xl border border-slate-300 p-8">
        <h1 className="text-center text-xl font-bold uppercase">
          {estado.alPaz ? "Paz y salvo" : "Certificado de mora"}
        </h1>

        {estado.alPaz ? (
          <p className="mt-8 leading-relaxed">
            La administración del edificio hace constar que el apartamento <strong>{apto.nombre}</strong> ({apto.codigo})
            se encuentra <strong>a paz y salvo</strong> por concepto de los servicios públicos de Agua, Luz y Gas
            administrados por el edificio, a la fecha de expedición de este documento.
          </p>
        ) : (
          <>
            <p className="mt-8 leading-relaxed">
              La administración del edificio hace constar que el apartamento <strong>{apto.nombre}</strong> ({apto.codigo})
              presenta, a la fecha de expedición de este documento, saldos pendientes por concepto de servicios
              públicos así:
            </p>
            <table className="mt-6 w-full text-sm">
              <thead className="border-b border-slate-300 text-left">
                <tr>
                  <th className="py-2">Periodo</th>
                  <th className="py-2">Servicio</th>
                  <th className="py-2">Monto</th>
                </tr>
              </thead>
              <tbody>
                {estado.itemsPendientes.map((item, i) => (
                  <tr key={i} className="border-b border-slate-100">
                    <td className="py-2">{item.periodo.etiqueta}</td>
                    <td className="py-2">{item.tipoServicio}</td>
                    <td className="py-2">{formatoMoneda(item.monto)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-right text-lg font-bold">Total pendiente: {formatoMoneda(estado.totalPendiente)}</p>
          </>
        )}

        <p className="mt-10">Se expide el {hoy}.</p>

        <div className="mt-16 border-t border-slate-400 pt-2 text-sm text-slate-600">
          Administración del edificio
        </div>
      </div>
    </main>
  );
}
