"use client";

/**
 * Menú del panel admin como "pills" redondeadas: azul por defecto, y la
 * página actual resaltada en rojo vivo. Es Client Component porque necesita
 * usePathname() para saber cuál está activa.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import IconoEngranaje from "./IconoEngranaje";

const ENLACES = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/apartamentos", label: "Apartamentos" },
  { href: "/admin/recibos", label: "Recibos" },
  { href: "/admin/comprobantes", label: "Cobros" },
  { href: "/admin/consumos", label: "Consumos" },
  { href: "/admin/documentos", label: "Documentos" },
  { href: "/admin/cuenta", label: "Ajustes", icono: true },
];

export default function NavAdmin() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-2 text-sm">
      {ENLACES.map(({ href, label, icono }) => {
        const activo = pathname === href || pathname?.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-1.5 rounded-full border px-4 py-1.5 font-medium transition ${
              activo
                ? "border-red-600 bg-red-600 text-white"
                : "border-blue-500 text-blue-600 hover:bg-blue-50 dark:border-blue-500 dark:text-blue-400 dark:hover:bg-blue-950/40"
            }`}
          >
            {icono && <IconoEngranaje className="h-4 w-4" />}
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
