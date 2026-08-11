"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Sección "Cargar/Reemplazar factura" de cada servicio en la página Recibos.
 * El botón "Subir" pasa a "Subido" (verde) apenas la factura queda cargada
 * en el servidor. Si el admin vuelve a abrir "Reemplazar factura" para subir
 * un archivo nuevo, el botón vuelve a "Subir" (azul) hasta que esa nueva
 * carga se complete.
 */
export default function FormularioFactura({ reciboId, facturaUrl, accion }) {
  const [reemplazando, setReemplazando] = useState(false);
  const facturaUrlPrevia = useRef(facturaUrl);

  useEffect(() => {
    if (facturaUrl !== facturaUrlPrevia.current) {
      facturaUrlPrevia.current = facturaUrl;
      setReemplazando(false); // la carga se completó: volver a mostrar verde
    }
  }, [facturaUrl]);

  const subido = !!facturaUrl && !reemplazando;

  return (
    <details
      className="ml-auto"
      onToggle={(e) => {
        if (e.target.open) setReemplazando(true);
      }}
    >
      <summary className="cursor-pointer text-xs text-brand-700 dark:text-brand-500">
        {facturaUrl ? "Reemplazar factura" : "Cargar la factura"}
      </summary>
      <form action={accion} className="mt-2 flex flex-wrap items-end gap-2">
        <input type="hidden" name="reciboId" value={reciboId} />
        <input type="file" name="archivo" required className="text-xs" />
        <button
          className={`rounded-lg px-3 py-1.5 text-xs font-medium text-white ${
            subido ? "bg-green-600 hover:bg-green-700" : "bg-brand-600 hover:bg-brand-700"
          }`}
        >
          {subido ? "Subido" : "Subir"}
        </button>
      </form>
    </details>
  );
}
