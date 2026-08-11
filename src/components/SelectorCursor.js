"use client";

/**
 * Sección "Mouse" de la página Mi cuenta: deja elegir qué bola reemplaza el
 * cursor del mouse en toda la aplicación (fútbol, basquetbol, bolos o
 * billar) y con qué tamaño. La preferencia se guarda en localStorage vía
 * CursorProvider, así que no requiere ninguna acción de servidor.
 */
import { useCursorBalon, TAMANO_MIN, TAMANO_MAX } from "./CursorProvider";
import DisenoBalon from "./DisenoBalon";

const OPCIONES = [
  { tipo: "futbol", etiqueta: "Fútbol" },
  { tipo: "basquetbol", etiqueta: "Basquetbol" },
  { tipo: "bolos", etiqueta: "Bolos" },
  { tipo: "billar", etiqueta: "Billar" },
];

export default function SelectorCursor() {
  const { tipoCursor, setTipoCursor, tamanoCursor, setTamanoCursor } = useCursorBalon();

  return (
    <div className="max-w-sm rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
      <h2 className="font-semibold">Mouse</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Elige la bola que reemplaza el cursor del mouse en toda la aplicación.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {OPCIONES.map((op) => (
          <button
            key={op.tipo}
            type="button"
            onClick={() => setTipoCursor(op.tipo)}
            title={op.etiqueta}
            className={`flex flex-col items-center gap-1 rounded-lg border-2 p-2 transition ${
              tipoCursor === op.tipo
                ? "border-brand-600 bg-brand-50 dark:bg-brand-700/20"
                : "border-transparent hover:border-slate-300 dark:hover:border-slate-600"
            }`}
          >
            <DisenoBalon tipo={op.tipo} className="h-10 w-10" />
            <span className="text-[11px] text-slate-600 dark:text-slate-400">{op.etiqueta}</span>
          </button>
        ))}
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <label htmlFor="tamano-cursor" className="text-sm font-medium">
            Tamaño
          </label>
          <span className="text-xs text-slate-500 dark:text-slate-400">{tamanoCursor}px</span>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <DisenoBalon tipo={tipoCursor} className="h-5 w-5 shrink-0" />
          <input
            id="tamano-cursor"
            type="range"
            min={TAMANO_MIN}
            max={TAMANO_MAX}
            step={2}
            value={tamanoCursor}
            onChange={(e) => setTamanoCursor(e.target.value)}
            className="w-full accent-brand-600"
          />
          <DisenoBalon tipo={tipoCursor} className="h-9 w-9 shrink-0" />
        </div>
      </div>
    </div>
  );
}
