"use client";

/**
 * Reemplaza el puntero del sistema por una "bola" (diseño propio, sin logos
 * ni marcas de terceros) que sigue al mouse. El tipo de bola (fútbol,
 * basquetbol, bolos o billar) se elige desde "Mouse" en Mi cuenta y se lee
 * de CursorProvider. Mientras sigue al cursor NO gira (queda quieto sobre
 * su eje).
 *
 * Si pasan 15 segundos sin mover el mouse (ignorando micro-ruido del
 * sensor), la bola se "suelta" del cursor y empieza a rebotar sola por
 * toda la pantalla (estilo salvapantallas); solo ahí empieza a girar,
 * lento, sobre su propio eje, en el mismo sentido en el que se desplaza
 * horizontalmente (como si rodara). En cuanto el mouse vuelve a moverse de
 * verdad, deja de rebotar y de girar, y sigue el cursor de inmediato.
 */
import { useEffect, useRef } from "react";
import { useCursorBalon } from "./CursorProvider";
import DisenoBalon from "./DisenoBalon";

const SEGUNDOS_INACTIVIDAD = 15;
const VELOCIDAD = 4; // píxeles por cuadro mientras rebota
const GRADOS_POR_CUADRO_REBOTE = 1.2; // giro lento mientras rebota
// Ignora micro-movimientos (ruido del sensor del mouse, mano apoyada sobre
// él, etc.) para que no cuenten como "actividad real" y así el balón sí
// llegue a rebotar aunque la mano siga cerca del mouse.
const UMBRAL_MOVIMIENTO_REAL = 6;

export default function CursorBalon() {
  const balonRef = useRef(null);
  const giroRef = useRef(null);
  const { tipoCursor, tamanoCursor } = useCursorBalon();

  useEffect(() => {
    const esTactil = window.matchMedia("(pointer: coarse)").matches;
    if (esTactil) return;

    const TAMANO = tamanoCursor; // tamaño elegido en Mi cuenta → Mouse

    document.documentElement.classList.add("cursor-balon-activo");

    let modo = "siguiendo"; // "siguiendo" (al cursor, sin girar) | "rebotando" (solo, gira lento)
    let temporizadorInactividad = null;
    let idAnimacion = null;
    let anguloRebote = 0;
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const vel = { x: VELOCIDAD, y: VELOCIDAD * 0.7 };

    function pintar(x, y) {
      if (balonRef.current) {
        balonRef.current.style.transform = `translate(${x}px, ${y}px)`;
      }
    }

    function detenerRebote() {
      if (idAnimacion) {
        cancelAnimationFrame(idAnimacion);
        idAnimacion = null;
      }
    }

    function iniciarRebote() {
      if (modo === "rebotando") return;
      modo = "rebotando";
      if (balonRef.current) balonRef.current.style.opacity = "1";

      function paso() {
        pos.x += vel.x;
        pos.y += vel.y;
        const maxX = window.innerWidth - TAMANO;
        const maxY = window.innerHeight - TAMANO;
        if (pos.x <= 0) {
          pos.x = 0;
          vel.x = Math.abs(vel.x);
        } else if (pos.x >= maxX) {
          pos.x = maxX;
          vel.x = -Math.abs(vel.x);
        }
        if (pos.y <= 0) {
          pos.y = 0;
          vel.y = Math.abs(vel.y);
        } else if (pos.y >= maxY) {
          pos.y = maxY;
          vel.y = -Math.abs(vel.y);
        }

        // Gira lento en el mismo sentido en el que se mueve horizontalmente
        // (como una pelota que rueda hacia donde avanza).
        anguloRebote += GRADOS_POR_CUADRO_REBOTE * (vel.x >= 0 ? 1 : -1);
        if (giroRef.current) giroRef.current.style.transform = `rotate(${anguloRebote}deg)`;

        pintar(pos.x, pos.y);
        idAnimacion = requestAnimationFrame(paso);
      }
      paso();
    }

    function reiniciarTemporizador() {
      if (temporizadorInactividad) clearTimeout(temporizadorInactividad);
      temporizadorInactividad = setTimeout(iniciarRebote, SEGUNDOS_INACTIVIDAD * 1000);
    }

    let ultimaXActividad = null;
    let ultimaYActividad = null;

    function mover(e) {
      // Mientras sigue al cursor, lo movemos siempre (se siente natural),
      // pero solo un desplazamiento mayor al umbral cuenta como "actividad
      // real" que reinicia el temporizador de inactividad.
      if (modo === "siguiendo") {
        pos.x = e.clientX - TAMANO / 2;
        pos.y = e.clientY - TAMANO / 2;
        pintar(pos.x, pos.y);
        if (balonRef.current) balonRef.current.style.opacity = "1";
      }

      const dx = ultimaXActividad === null ? Infinity : Math.abs(e.clientX - ultimaXActividad);
      const dy = ultimaYActividad === null ? Infinity : Math.abs(e.clientY - ultimaYActividad);
      if (dx <= UMBRAL_MOVIMIENTO_REAL && dy <= UMBRAL_MOVIMIENTO_REAL) return; // ruido: no reinicia nada

      ultimaXActividad = e.clientX;
      ultimaYActividad = e.clientY;

      if (modo === "rebotando") {
        detenerRebote();
        modo = "siguiendo";
        // Al volver a seguir al cursor, el balón no gira: queda quieto.
        if (giroRef.current) giroRef.current.style.transform = "";
        pos.x = e.clientX - TAMANO / 2;
        pos.y = e.clientY - TAMANO / 2;
        pintar(pos.x, pos.y);
        if (balonRef.current) balonRef.current.style.opacity = "1";
      }

      reiniciarTemporizador();
    }
    function ocultar() {
      if (balonRef.current) balonRef.current.style.opacity = "0";
    }

    window.addEventListener("mousemove", mover);
    document.documentElement.addEventListener("mouseleave", ocultar);
    reiniciarTemporizador();

    return () => {
      document.documentElement.classList.remove("cursor-balon-activo");
      window.removeEventListener("mousemove", mover);
      document.documentElement.removeEventListener("mouseleave", ocultar);
      if (temporizadorInactividad) clearTimeout(temporizadorInactividad);
      detenerRebote();
    };
  }, [tamanoCursor]);

  return (
    <div
      ref={balonRef}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[9999] opacity-0 transition-opacity duration-150"
      style={{ willChange: "transform", width: tamanoCursor, height: tamanoCursor }}
    >
      <div ref={giroRef} className="h-full w-full">
        <DisenoBalon tipo={tipoCursor} className="h-full w-full drop-shadow-md" />
      </div>
    </div>
  );
}
