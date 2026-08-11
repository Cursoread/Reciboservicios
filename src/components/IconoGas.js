/**
 * Ícono de Gas natural (diseño propio, genérico) para identificar el
 * recuadro del recibo de gas en la página Recibos.
 */
export default function IconoGas({ className = "h-8 w-8" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <circle cx="12" cy="12" r="11" fill="#1e3a5f" />
      <path
        d="M12.5 4.5c.6 2 .1 3.1-.8 4.1-1 1.1-2.3 2.3-2.3 4.3a3.6 3.6 0 0 0 7.2 0c0-1.6-.7-2.5-1.3-3.3-.2 1-.7 1.6-1.3 1.6-.7 0-1.1-.6-1-1.4.1-1.4.6-2.6-.5-5.3Z"
        fill="#facc15"
      />
    </svg>
  );
}
