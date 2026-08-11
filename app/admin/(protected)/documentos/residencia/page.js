const repo = require("../../../../../src/lib/repo");
import BotonImprimir from "../../../../../src/components/BotonImprimir";

function formatoFechaLarga(fechaStr) {
  if (!fechaStr) return "—";
  const [y, m, d] = fechaStr.split("-").map(Number);
  const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  return `${d} de ${meses[m - 1]} de ${y}`;
}

export default function CertificadoResidenciaPage({ searchParams }) {
  const apartamentoId = searchParams?.apartamentoId;
  const fechaInicio = searchParams?.fechaInicio;
  const fechaFin = searchParams?.fechaFin;
  const apto = repo.getApartamentoById(apartamentoId);

  if (!apto || !fechaInicio || !fechaFin) {
    return <main className="p-8">Faltan datos para generar el certificado. Vuelve a la sección Documentos.</main>;
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="no-imprimir mb-6 flex justify-between">
        <a href="/admin/documentos" className="text-sm text-slate-500 hover:underline">← Volver</a>
        <BotonImprimir />
      </div>

      <div className="rounded-xl border border-slate-300 p-8">
        <h1 className="text-center text-xl font-bold uppercase">Certificado de residencia</h1>

        <p className="mt-8 leading-relaxed">
          La administración del edificio hace constar que el apartamento <strong>{apto.nombre}</strong> ({apto.codigo}),
          con una ocupación registrada de <strong>{apto.personasBase}</strong> persona(s), ha tenido como
          lugar de residencia dicho apartamento desde el <strong>{formatoFechaLarga(fechaInicio)}</strong> hasta
          el <strong>{formatoFechaLarga(fechaFin)}</strong>.
        </p>

        <p className="mt-6 leading-relaxed">
          Este certificado se expide a solicitud del interesado para los fines que estime convenientes.
        </p>

        <p className="mt-10">Se expide el {formatoFechaLarga(new Date().toISOString().slice(0, 10))}.</p>

        <div className="mt-16 border-t border-slate-400 pt-2 text-sm text-slate-600">
          Administración del edificio
        </div>
      </div>
    </main>
  );
}
