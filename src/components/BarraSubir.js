"use client";

/**
 * Barra azul celeste fija en la parte inferior de TODAS las páginas: al
 * pulsarla, hace scroll suave hasta la parte superior de la página actual.
 * No se imprime (clase "no-imprimir", igual que el resto de la UI de
 * navegación).
 */
export default function BarraSubir() {
  function subir() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <button
      type="button"
      onClick={subir}
      aria-label="Subir al inicio de la página"
      className="no-imprimir fixed inset-x-0 bottom-0 z-40 w-full bg-sky-400 py-2 text-center text-sm font-semibold text-white shadow-[0_-2px_6px_rgba(0,0,0,0.15)] hover:bg-sky-500"
    >
      ↑ Subir
    </button>
  );
}
