export default function RecuperarPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 px-6 text-center">
      <h1 className="text-xl font-bold">¿Olvidaste tu contraseña?</h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Por ahora la recuperación no es automática: escríbele al administrador del edificio (usuario{" "}
        <strong>admin</strong>) para que te restablezca la contraseña desde su panel, en la sección
        Apartamentos. Si tú eres el administrador y olvidaste tu propia contraseña, contacta a quien tenga
        acceso directo a la base de datos de Supabase del proyecto para actualizarla ahí.
      </p>
      <a href="/" className="text-sm text-brand-700 hover:underline dark:text-brand-500">
        ← Volver al inicio de sesión
      </a>
    </main>
  );
}
