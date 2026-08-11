/**
 * Ícono de engranaje (diseño propio, genérico) usado como "logo" de la
 * sección Ajustes, tanto en el nav como en el encabezado de la página.
 */
export default function IconoEngranaje({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
      <path d="M19.4 13.2c.04-.4.06-.79.06-1.2s-.02-.8-.06-1.2l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.5 7.5 0 0 0-2.06-1.2l-.36-2.54a.5.5 0 0 0-.5-.43h-3.84a.5.5 0 0 0-.5.43l-.36 2.54a7.5 7.5 0 0 0-2.06 1.2l-2.39-.96a.5.5 0 0 0-.6.22L2.09 8.58a.5.5 0 0 0 .12.64L4.24 10.8c-.04.4-.06.79-.06 1.2s.02.8.06 1.2l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.3.6.22l2.39-.96c.62.51 1.31.91 2.06 1.2l.36 2.54c.05.25.26.43.5.43h3.84c.24 0 .45-.18.5-.43l.36-2.54a7.5 7.5 0 0 0 2.06-1.2l2.39.96c.21.08.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58Z" />
    </svg>
  );
}
