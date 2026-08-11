import { loginUnificado } from "../src/lib/actions";
import VideoFondoLogin from "../src/components/VideoFondoLogin";
import OcultarPorInactividad from "../src/components/OcultarPorInactividad";

export default function Home({ searchParams }) {
  const conError = searchParams?.error === "1";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6">
      <VideoFondoLogin />

      <OcultarPorInactividad segundos={15}>
        <div className="relative z-10 w-full max-w-sm rounded-2xl border border-white/40 bg-white/85 p-8 shadow-xl backdrop-blur-sm dark:border-slate-700/60 dark:bg-slate-900/85">
          <h1 className="text-center text-lg font-semibold text-slate-700 dark:text-slate-200">Recibos de la casa</h1>

          <form action={loginUnificado} className="mt-6 flex flex-col gap-4">
            {conError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-center text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                Usuario o contraseña incorrectos.
              </p>
            )}
            <label className="flex flex-col gap-1 text-sm text-slate-700 dark:text-slate-200">
              Usuario
              <input
                name="usuario"
                required
                autoFocus
                placeholder="P1 o admin"
                className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-700 dark:text-slate-200">
              Contraseña
              <input
                name="password"
                type="password"
                required
                className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
              />
            </label>
            <button className="mt-2 rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">
              Conectar
            </button>
          </form>

          <a
            href="/recuperar"
            className="mt-4 block text-center text-sm text-slate-500 hover:underline dark:text-slate-400"
          >
            ¿Olvidaste tu contraseña?
          </a>
        </div>
      </OcultarPorInactividad>
    </main>
  );
}
