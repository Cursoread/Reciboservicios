import { redirect } from "next/navigation";

/**
 * La página "Pagos" se retiró: su única función (marcar cada cuota como
 * pagada/pendiente) ya vive en el Dashboard, en la misma tabla por
 * apartamento — así se evita tener la misma información duplicada en dos
 * pantallas. Este archivo se deja como redirección por si alguien tenía la
 * URL guardada en favoritos.
 */
export default function PagosPageRedirect({ searchParams }) {
  const periodoId = searchParams?.periodoId;
  redirect(periodoId ? `/admin/dashboard?periodoId=${periodoId}` : "/admin/dashboard");
}
