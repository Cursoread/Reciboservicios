"use client";

/**
 * Modo claro/oscuro sin dependencias externas: guarda la preferencia en
 * localStorage y agrega/quita la clase "dark" en <html> (Tailwind está
 * configurado con darkMode: "class").
 */
import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({ theme: "light", toggle: () => {} });

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const guardado = window.localStorage.getItem("theme");
    const preferido = guardado || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(preferido);
    document.documentElement.classList.toggle("dark", preferido === "dark");
  }, []);

  function toggle() {
    setTheme((actual) => {
      const nuevo = actual === "dark" ? "light" : "dark";
      window.localStorage.setItem("theme", nuevo);
      document.documentElement.classList.toggle("dark", nuevo === "dark");
      return nuevo;
    });
  }

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
