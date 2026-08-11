"use client";

/**
 * Guarda qué "bola" usa el cursor animado (fútbol / basquetbol / bolos /
 * billar) y su tamaño, elegidos desde el selector "Mouse" en Mi cuenta.
 * Funciona igual que ThemeProvider/AccentProvider: preferencia en
 * localStorage, disponible globalmente vía contexto.
 */
import { createContext, useContext, useEffect, useState } from "react";

const TIPOS_VALIDOS = ["futbol", "basquetbol", "bolos", "billar"];
const CLAVE_TIPO = "cursorBalon";
const CLAVE_TAMANO = "cursorTamano";

export const TAMANO_MIN = 20;
export const TAMANO_MAX = 64;
export const TAMANO_DEFECTO = 36;

function tamanoValido(n) {
  return Number.isFinite(n) && n >= TAMANO_MIN && n <= TAMANO_MAX;
}

const CursorContext = createContext({
  tipoCursor: "futbol",
  setTipoCursor: () => {},
  tamanoCursor: TAMANO_DEFECTO,
  setTamanoCursor: () => {},
});

export function CursorProvider({ children }) {
  const [tipoCursor, setTipoCursorState] = useState("futbol");
  const [tamanoCursor, setTamanoCursorState] = useState(TAMANO_DEFECTO);

  useEffect(() => {
    const tipoGuardado = window.localStorage.getItem(CLAVE_TIPO);
    if (TIPOS_VALIDOS.includes(tipoGuardado)) setTipoCursorState(tipoGuardado);

    const tamanoGuardado = Number(window.localStorage.getItem(CLAVE_TAMANO));
    if (tamanoValido(tamanoGuardado)) setTamanoCursorState(tamanoGuardado);
  }, []);

  function setTipoCursor(tipo) {
    if (!TIPOS_VALIDOS.includes(tipo)) return;
    window.localStorage.setItem(CLAVE_TIPO, tipo);
    setTipoCursorState(tipo);
  }

  function setTamanoCursor(tamano) {
    const n = Number(tamano);
    if (!tamanoValido(n)) return;
    window.localStorage.setItem(CLAVE_TAMANO, String(n));
    setTamanoCursorState(n);
  }

  return (
    <CursorContext.Provider value={{ tipoCursor, setTipoCursor, tamanoCursor, setTamanoCursor }}>
      {children}
    </CursorContext.Provider>
  );
}

export function useCursorBalon() {
  return useContext(CursorContext);
}
