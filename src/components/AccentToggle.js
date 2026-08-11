"use client";

import { useAccent } from "./AccentProvider";

/** Icono de cielo despejado (acento azul celeste). */
function IconoCielo() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <circle cx="9" cy="9" r="3.2" fill="#fbbf24" />
      <path
        d="M7 17.5h10.2a3 3 0 0 0 .3-5.98 4 4 0 0 0-7.6-1.5A3.4 3.4 0 0 0 6.7 13a3 3 0 0 0 .3 4.5Z"
        fill="#bae6fd"
        stroke="#38bdf8"
        strokeWidth="0.4"
      />
    </svg>
  );
}

/** Icono de lluvia (acento gris plateado). */
function IconoLluvia() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path
        d="M6.7 13.5h10.2a3 3 0 0 0 .3-5.98 4 4 0 0 0-7.6-1.5A3.4 3.4 0 0 0 6.4 9a3 3 0 0 0 .3 4.5Z"
        fill="#cbd5e1"
        stroke="#94a3b8"
        strokeWidth="0.4"
      />
      <g stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round">
        <path d="M8 16.5 7 19" />
        <path d="M12 16.5 11 19" />
        <path d="M16 16.5 15 19" />
      </g>
    </svg>
  );
}

export default function AccentToggle() {
  const { accent, toggle } = useAccent();
  return (
    <button
      onClick={toggle}
      aria-label="Cambiar color de acento (Cielo / Lluvia)"
      title="Cambiar color de acento (Cielo / Lluvia)"
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      {accent === "lluvia" ? <IconoLluvia /> : <IconoCielo />}
    </button>
  );
}
