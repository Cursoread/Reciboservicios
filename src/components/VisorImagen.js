"use client";

/**
 * Botón "Visualizar" que abre el comprobante en un modal con efecto de zoom
 * siguiendo el mouse (como en las fichas de producto de Mercado Libre), sin
 * descargar el archivo. Pensado para imágenes (jpg/png/webp); para otros
 * tipos de archivo el llamador debe usar un enlace normal en su lugar.
 */
import { useRef, useState } from "react";

export default function VisorImagen({ src, alt, label = "Visualizar" }) {
  const [abierto, setAbierto] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const contRef = useRef(null);

  function mover(e) {
    const rect = contRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPos({ x: Math.min(100, Math.max(0, x)), y: Math.min(100, Math.max(0, y)) });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="rounded-lg bg-[#1e3a8a] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1e40af]"
      >
        {label}
      </button>

      {abierto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setAbierto(false)}
        >
          <button
            type="button"
            onClick={() => setAbierto(false)}
            className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-white"
          >
            Cerrar ✕
          </button>

          <div
            ref={contRef}
            onClick={(e) => e.stopPropagation()}
            onMouseMove={mover}
            onMouseEnter={() => setZoom(true)}
            onMouseLeave={() => setZoom(false)}
            title={alt}
            className="relative w-[min(90vw,720px)] h-[min(85vh,720px)] cursor-zoom-in overflow-hidden rounded-xl border-4 border-white bg-white bg-no-repeat"
            style={{
              backgroundImage: `url(${src})`,
              backgroundSize: zoom ? "220%" : "contain",
              backgroundPosition: zoom ? `${pos.x}% ${pos.y}%` : "center",
            }}
          />
          <p className="absolute bottom-4 text-xs text-white/80">Mueve el mouse sobre la imagen para acercar</p>
        </div>
      )}
    </>
  );
}
