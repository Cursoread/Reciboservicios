"use client";

/**
 * Ilustraciones (diseño propio, sin logos ni marcas de terceros) de las
 * distintas "bolas" que se pueden usar como cursor. Se usan tanto en el
 * cursor real (CursorBalon.js) como en las miniaturas del selector "Mouse"
 * de la página Mi cuenta (SelectorCursor.js), para que se vean idénticas.
 */
import { useId } from "react";

export default function DisenoBalon({ tipo, className }) {
  const idBase = useId();

  if (tipo === "basquetbol") {
    return (
      <svg viewBox="0 0 36 36" className={className}>
        <circle cx="18" cy="18" r="16" fill="#ea580c" />
        <g stroke="#1c1917" strokeWidth="1.4" fill="none" strokeLinecap="round">
          <line x1="18" y1="2" x2="18" y2="34" />
          <line x1="2" y1="18" x2="34" y2="18" />
          <path d="M4,7 Q18,18 4,29" />
          <path d="M32,7 Q18,18 32,29" />
        </g>
        <circle cx="18" cy="18" r="16" fill="none" stroke="#0f172a" strokeWidth="1.3" />
      </svg>
    );
  }

  if (tipo === "bolos") {
    return (
      <svg viewBox="0 0 36 36" className={className}>
        <circle cx="18" cy="18" r="16" fill="#7c3aed" />
        <circle cx="13" cy="13" r="2.3" fill="#1e1b3a" />
        <circle cx="21" cy="12" r="2.3" fill="#1e1b3a" />
        <circle cx="17" cy="20" r="2.3" fill="#1e1b3a" />
        <ellipse cx="13" cy="9" rx="4" ry="2.2" fill="white" opacity="0.25" />
        <circle cx="18" cy="18" r="16" fill="none" stroke="#0f172a" strokeWidth="1.3" />
      </svg>
    );
  }

  if (tipo === "billar") {
    const clipId = `clip-billar-${idBase}`;
    return (
      <svg viewBox="0 0 36 36" className={className}>
        <defs>
          <clipPath id={clipId}>
            <circle cx="18" cy="18" r="16" />
          </clipPath>
        </defs>
        <circle cx="18" cy="18" r="16" fill="white" />
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="9" width="36" height="18" fill="#2563eb" />
        </g>
        <circle cx="18" cy="18" r="7" fill="white" stroke="#0f172a" strokeWidth="1" />
        <text x="18" y="21" fontSize="8" fontWeight="700" textAnchor="middle" fill="#0f172a" fontFamily="Arial, sans-serif">
          10
        </text>
        <circle cx="18" cy="18" r="16" fill="none" stroke="#0f172a" strokeWidth="1.3" />
      </svg>
    );
  }

  // "futbol" (por defecto): diseño de remolino/cintas de colores, sin
  // logos ni escudos oficiales.
  const clipId = `clip-futbol-${idBase}`;
  return (
    <svg viewBox="0 0 36 36" className={className}>
      <defs>
        <clipPath id={clipId}>
          <circle cx="18" cy="18" r="16" />
        </clipPath>
      </defs>
      <circle cx="18" cy="18" r="16" fill="white" />
      <g clipPath={`url(#${clipId})`}>
        <path d="M-4,27 Q10,7 40,14" stroke="#1d4ed8" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M-3,13 Q15,32 39,22" stroke="#b91c1c" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <path d="M4,35 Q20,18 35,1" stroke="#15803d" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M-4,3 Q16,20 40,31" stroke="#38bdf8" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
      <circle cx="18" cy="18" r="16" fill="none" stroke="#0f172a" strokeWidth="1.3" />
    </svg>
  );
}
