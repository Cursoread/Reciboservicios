"use client";

export default function BotonImprimir() {
  return (
    <button
      onClick={() => window.print()}
      className="no-imprimir rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
    >
      Imprimir / Guardar como PDF
    </button>
  );
}
