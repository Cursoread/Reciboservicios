import Link from "next/link";
import { solicitarResetPassword } from "../../src/lib/actions";

export default function OlvidePasswordPage({ searchParams }) {
  const enviado = searchParams?.enviado === "1";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-900">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <h1 className="text-lg font-bold">¿Olvidaste tu contraseña?</h1>

        {enviado ? (
          <>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
              Si el usuario existe y tiene un correo de contacto registrado, te acabamos de enviar un
              enlace para restablecer tu contraseña. Revisá tu bandeja de entrada (y spam) — el enlace
              es válido por 30 minutos.
            </p>
          </>
        ) : (
          <>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
              Escribí tu código de apartamento (ej. <b>P1</b>) o <b>admin</b> y te mandamos un enlace
              para restablecer la contraseña al correo que tengas registrado.
            </p>
            <form action={solicitarResetPassword} className="mt-4 flex flex-col gap-3">
              <input
                name="usuario"
                required
                placeholder="P1, P2... o admin"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
              />
              <button className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700">
                Enviar enlace de recuperación
              </button>
            </form>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              ¿Todavía no tenés un correo registrado? Pedile al administrador que te lo cargue desde
              Apartamentos, o si sos el administrador, cargalo desde Ajustes → Cuenta.
            </p>
          </>
        )}

        <Link href="/" className="mt-4 inline-block text-sm text-brand-700 hover:underline dark:text-brand-500">
          ← Volver al inicio de sesión
        </Link>
      </div>
    </div>
  );
}
