"use client";

/**
 * Refresca los datos de la página (server-side) cada cierto intervalo, sin
 * recargar el navegador. Útil para que el dashboard/pagos se vean "en vivo"
 * cuando hay varias personas usando la app al mismo tiempo (ej. el admin
 * marcando pagos mientras el apartamento tiene su vista abierta).
 */
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AutoRefresh({ intervaloMs = 10000 }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => {
      router.refresh();
    }, intervaloMs);
    return () => clearInterval(id);
  }, [router, intervaloMs]);

  return null;
}
