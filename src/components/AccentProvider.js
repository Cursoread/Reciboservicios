"use client";

/**
 * Segundo interruptor de apariencia, independiente del modo claro/oscuro:
 * cambia el color de acento ("brand") de toda la app entre "cielo" (azul
 * celeste, por defecto) y "lluvia" (gris plateado). Funciona igual que
 * ThemeProvider — guarda la preferencia en localStorage y la aplica como
 * atributo data-accent en <html>, que activa las variables CSS definidas
 * en app/globals.css.
 */
import { createContext, useContext, useEffect, useState } from "react";

const AccentContext = createContext({ accent: "cielo", toggle: () => {} });

export function AccentProvider({ children }) {
  const [accent, setAccent] = useState("cielo");

  useEffect(() => {
    const guardado = window.localStorage.getItem("accent");
    const preferido = guardado === "lluvia" ? "lluvia" : "cielo";
    setAccent(preferido);
    document.documentElement.setAttribute("data-accent", preferido);
  }, []);

  function toggle() {
    setAccent((actual) => {
      const nuevo = actual === "cielo" ? "lluvia" : "cielo";
      window.localStorage.setItem("accent", nuevo);
      document.documentElement.setAttribute("data-accent", nuevo);
      return nuevo;
    });
  }

  return <AccentContext.Provider value={{ accent, toggle }}>{children}</AccentContext.Provider>;
}

export function useAccent() {
  return useContext(AccentContext);
}
