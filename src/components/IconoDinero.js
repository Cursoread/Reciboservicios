/**
 * Ícono de bolsa de dinero (diseño propio) usado como "logo" de la ventana
 * Cobros en Ajustes.
 */
export default function IconoDinero({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        d="M9.2 3.2c-.6.9-1.1 1.9-1.4 2.9 2.7-.6 5.7-.6 8.4 0-.3-1-.8-2-1.4-2.9"
        fill="none"
        stroke="#eab308"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.8 6.6c-2 1-3.4 3.6-3.4 6.8 0 4.6 3.4 7.4 8.6 7.4s8.6-2.8 8.6-7.4c0-3.2-1.4-5.8-3.4-6.8-3.4-1.1-6.9-1.1-10.4 0Z"
        fill="#22a559"
      />
      <text
        x="12"
        y="15.5"
        textAnchor="middle"
        fontSize="7"
        fontWeight="700"
        fill="#ffffff"
        fontFamily="Arial, sans-serif"
      >
        $
      </text>
    </svg>
  );
}
