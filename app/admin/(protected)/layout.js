import { redirect } from "next/navigation";
import { getSesionAdmin } from "../../../src/lib/session";
import { logout } from "../../../src/lib/actions";
import ThemeToggle from "../../../src/components/ThemeToggle";
import AccentToggle from "../../../src/components/AccentToggle";
import AutoRefresh from "../../../src/components/AutoRefresh";
import NavAdmin from "../../../src/components/NavAdmin";

export default function AdminLayout({ children }) {
  const sesion = getSesionAdmin();
  if (!sesion) redirect("/");

  return (
    <div className="min-h-screen">
      <AutoRefresh intervaloMs={10000} />
      <header className="no-imprimir border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <NavAdmin />
          <div className="flex items-center gap-3">
            <AccentToggle />
            <ThemeToggle />
            <form action={logout}>
              <button className="text-sm text-slate-500 hover:underline">Salir</button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-6 py-8">{children}</div>
    </div>
  );
}
