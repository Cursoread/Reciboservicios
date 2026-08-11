import { redirect } from "next/navigation";
import Link from "next/link";
const repo = require("../../../src/lib/repo");
import { getSesionApto } from "../../../src/lib/session";
import { logout } from "../../../src/lib/actions";
import ThemeToggle from "../../../src/components/ThemeToggle";
import AccentToggle from "../../../src/components/AccentToggle";
import AutoRefresh from "../../../src/components/AutoRefresh";

export default function AptoLayout({ children }) {
  const sesion = getSesionApto();
  if (!sesion) redirect("/");

  const apto = repo.getApartamentoById(sesion.apartamentoId);
  const titulo = apto?.familia ? `Familia ${apto.familia}` : `Apartamento ${sesion.codigo}`;

  return (
    <div className="min-h-screen">
      <AutoRefresh intervaloMs={10000} />
      <header className="no-imprimir border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex flex-wrap items-center gap-6">
            <span className="font-bold">{titulo}</span>
            <nav className="flex flex-wrap gap-4 text-sm">
              <Link href="/apto/dashboard" className="hover:underline">Dashboard</Link>
              <Link href="/apto/cuenta" className="hover:underline">Mi cuenta</Link>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <AccentToggle />
            <ThemeToggle />
            <form action={logout}>
              <button className="text-sm text-slate-500 hover:underline">Salir</button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-6 py-8">{children}</div>
    </div>
  );
}
