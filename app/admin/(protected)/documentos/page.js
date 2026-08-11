const repo = require("../../../../src/lib/repo");

export default async function DocumentosPage() {
  const apartamentos = await repo.getApartamentos();
  const hoy = new Date().toISOString().slice(0, 10);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold">Documentos</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Genera certificados listos para imprimir o guardar como PDF (usa el botón de imprimir del navegador).
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {apartamentos.map((apto) => (
          <div key={apto.id} className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <h2 className="font-semibold">{apto.nombre}</h2>

            <div className="mt-3 flex flex-wrap items-end gap-6">
              <form method="GET" action="/admin/documentos/residencia" target="_blank" className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="apartamentoId" value={apto.id} />
                <label className="flex flex-col gap-1 text-xs">
                  Desde
                  <input type="date" name="fechaInicio" required defaultValue={hoy} className="rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900" />
                </label>
                <label className="flex flex-col gap-1 text-xs">
                  Hasta
                  <input type="date" name="fechaFin" required defaultValue={hoy} className="rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900" />
                </label>
                <button className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700">
                  Certificado de residencia
                </button>
              </form>

              <a
                href={`/admin/documentos/estado?apartamentoId=${apto.id}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700"
              >
                Paz y salvo / certificado de mora
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
