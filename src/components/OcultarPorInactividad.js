"use client";

/**
 * Envuelve el cuadro de login: si pasan `segundos` sin ningún movimiento de
 * mouse, tecla, scroll o toque, lo hace desaparecer (queda solo el video de
 * fondo). Cualquier actividad lo vuelve a mostrar de inmediato.
 */
import { useEffect, useRef, useState } from "react";

export default function OcultarPorInactividad({ children, segundos = 15 }) {
  const [visible, setVisible] = useState(true);
  const timeoutRef = useRef(null);

  useEffect(() => {
    function reiniciar() {
      setVisible(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setVisible(false), segundos * 1000);
    }

    const eventos = ["mousemove", "mousedown", "keydown", "touchstart", "scroll", "wheel"];
    eventos.forEach((ev) => window.addEventListener(ev, reiniciar));
    reiniciar();

    return () => {
      eventos.forEach((ev) => window.removeEventListener(ev, reiniciar));
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [segundos]);

  return (
    <div className={`transition-opacity duration-700 ${visible ? "opacity-100" : "pointer-events-none opacity-0"}`}>
      {children}
    </div>
  );
}
