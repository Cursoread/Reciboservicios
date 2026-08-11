import Link from "next/link";
import { confirmarResetPassword } from "../../src/lib/actions";

const MENSAJES_ERROR = {
  token: "El enlace no es válido o ya expiró. Pedí uno nuevo desde \"Olvidé mi contraseña\".",
  corta: "La contraseña debe tener al menos 4 caracteres.",
  confirmar: "Las contraseñas no coinciden.",
};

export default function ResetPasswordPage({ searchParams }) {
  const token = searchParams?.token || "";
  const error = searchParams?.error ? MENSAJES_ERROR[searchParams.error] : null;

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-900">
        <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h1 className="text-lg font-bold">Enlace inválido</h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            Este enlace no incluye un token de recuperación. Pedí uno nuevo.
          </p>
          <Link href="/olvide-password" className="mt-4 inline-block text-sm text-brand-700 hover:underline dark:text-brand-500">
            Ir a "Olvidé mi contraseña"
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-900">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <h1 className="text-lg font-bold text-center">Restablecer contraseña</h1>

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        )}

        <form action={confirmarResetPassword} className="mt-4 flex flex-col gap-3">
          <input type="hidden" name="token" value={token} />
          <label className="flex flex-col gap-1 text-xs">
            Nueva contraseña
            <input
              type="password"
              name="passwordNueva"
              required
              minLength={4}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            Confirmar contraseña
            <input
              type="password"
              name="passwordConfirmar"
              required
              minLength={4}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
            />
          </label>
          <button className="mt-2 rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Guardar nueva contraseña
          </button>
        </form>

        <Link href="/" className="mt-4 inline-block text-center text-sm text-brand-700 hover:underline dark:text-brand-500">
          ← Volver al inicio de sesión
        </Link>
      </div>
    </div>
  );
}
