/**
 * Ícono de Agua (diseño propio, genérico) para identificar el recuadro del
 * recibo de acueducto en la página Recibos.
 */
export default function IconoAgua({ className = "h-8 w-8" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <circle cx="12" cy="12" r="11" fill="#0ea5e9" />
      <path
        d="M12 5.5c2.4 3.1 5 6.3 5 9.2a5 5 0 0 1-10 0c0-2.9 2.6-6.1 5-9.2Z"
        fill="#ffffff"
      />
      <ellipse cx="10.3" cy="14" rx="1.1" ry="1.6" fill="#0ea5e9" opacity="0.5" />
    </svg>
  );
}
