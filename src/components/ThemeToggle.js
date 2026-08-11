"use client";

import { useTheme } from "./ThemeProvider";

/** Icono de sol (modo claro). */
function IconoSol() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <circle cx="12" cy="12" r="4.5" fill="#f59e0b" />
      <g stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round">
        <path d="M12 2.5v2.4M12 19.1v2.4M21.5 12h-2.4M4.9 12H2.5M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7M18.4 18.4l-1.7-1.7M7.3 7.3 5.6 5.6" />
      </g>
    </svg>
  );
}

/** Icono de luna (modo oscuro). */
function IconoLuna() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path
        d="M20 14.5a8.5 8.5 0 1 1-9.4-11.4 7 7 0 0 0 9.4 11.4Z"
        fill="#cbd5e1"
        stroke="#94a3b8"
        strokeWidth="0.5"
      />
    </svg>
  );
}

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      aria-label="Cambiar modo claro/oscuro"
      title="Cambiar modo claro/oscuro"
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      {theme === "dark" ? <IconoSol /> : <IconoLuna />}
    </button>
  );
}
