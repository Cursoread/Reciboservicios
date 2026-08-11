import { redirect } from "next/navigation";

// El login quedó unificado en "/". Esta ruta se conserva solo por si alguien
// tenía el enlace guardado.
export default function AdminLoginRedirect() {
  redirect("/");
}
