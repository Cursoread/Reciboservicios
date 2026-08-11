/**
 * Ícono de edificio (diseño propio) usado como "logo" de la ventana Apto en
 * Ajustes.
 */
export default function IconoEdificio({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <rect x="4" y="3" width="11" height="18" rx="1" fill="#64748b" />
      <rect x="15" y="9" width="6" height="12" rx="1" fill="#94a3b8" />
      <g fill="#e2e8f0">
        <rect x="6" y="5.5" width="2.2" height="2.2" rx="0.4" />
        <rect x="9.8" y="5.5" width="2.2" height="2.2" rx="0.4" />
        <rect x="6" y="9.5" width="2.2" height="2.2" rx="0.4" />
        <rect x="9.8" y="9.5" width="2.2" height="2.2" rx="0.4" />
        <rect x="6" y="13.5" width="2.2" height="2.2" rx="0.4" />
        <rect x="9.8" y="13.5" width="2.2" height="2.2" rx="0.4" />
        <rect x="17" y="11.5" width="2" height="2" rx="0.4" />
        <rect x="17" y="15" width="2" height="2" rx="0.4" />
      </g>
      <rect x="8.5" y="17" width="2" height="4" fill="#334155" />
    </svg>
  );
}
