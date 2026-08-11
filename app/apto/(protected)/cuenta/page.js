import { cambiarPasswordApto } from "../../../../src/lib/actions";

const MENSAJES_ERROR = {
  actual: "La contraseña actual no es correcta.",
  corta: "La nueva contraseña debe tener al menos 4 caracteres.",
  confirmar: "La nueva contraseña y la confirmación no coinciden.",
};

export default function CuentaAptoPage({ searchParams }) {
  const error = searchParams?.error;
  const ok = searchParams?.ok === "1";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Mi cuenta</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Cambia la contraseña de acceso de tu apartamento.
        </p>
      </div>

      <div className="max-w-sm rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        {ok && (
          <p className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            Contraseña actualizada correctamente.
          </p>
        )}
        {error && MENSAJES_ERROR[error] && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {MENSAJES_ERROR[error]}
          </p>
        )}

        <form action={cambiarPasswordApto} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm">
            Contraseña actual
            <input name="passwordActual" type="password" required className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Nueva contraseña
            <input name="passwordNueva" type="password" required minLength={4} className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Confirmar nueva contraseña
            <input name="passwordConfirmar" type="password" required minLength={4} className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900" />
          </label>
          <button className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">
            Guardar nueva contraseña
          </button>
        </form>
      </div>
    </div>
  );
}
