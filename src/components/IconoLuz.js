/**
 * Ícono de Luz/Energía (diseño propio, genérico) para identificar el
 * recuadro del recibo de energía en la página Recibos.
 */
export default function IconoLuz({ className = "h-8 w-8" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <circle cx="12" cy="12" r="11" fill="#f97316" />
      <path d="M13 3.5 6.5 13.5h4l-1 7 7-10.5h-4.2l1.7-6.5Z" fill="#ffffff" />
    </svg>
  );
}
