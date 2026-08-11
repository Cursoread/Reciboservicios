"use client";

import { useState } from "react";
import { cambiarPasswordUsuario } from "../lib/actions";

const MENSAJES_ERROR = {
  actual: "La contraseña actual no es correcta.",
  corta: "La nueva contraseña debe tener al menos 4 caracteres.",
  confirmar: "La nueva contraseña y la confirmación no coinciden.",
  usuario: "Selecciona un usuario válido.",
};

/**
 * Ventana "Cambio contraseña" de Ajustes: el admin elige a quién le cambia
 * la contraseña (a sí mismo o a un apartamento). Solo se pide "Contraseña
 * actual" cuando el usuario elegido es el Admin (su propia cuenta); para los
 * demás usuarios (apartamentos) el admin la restablece directamente.
 */
export default function FormularioCambioPassword({ apartamentos, error, ok }) {
  const [usuario, setUsuario] = useState("ADMIN");
  const esAdmin = usuario === "ADMIN";

  return (
    <div className="w-full max-w-xs shrink-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
      <h2 className="mb-2 text-sm font-semibold">Cambio contraseña</h2>

      {ok && (
        <p className="mb-3 rounded-lg bg-emerald-50 px-2 py-1.5 text-xs text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          Contraseña actualizada correctamente.
        </p>
      )}
      {error && MENSAJES_ERROR[error] && (
        <p className="mb-3 rounded-lg bg-red-50 px-2 py-1.5 text-xs text-red-700 dark:bg-red-950 dark:text-red-300">
          {MENSAJES_ERROR[error]}
        </p>
      )}

      <form action={cambiarPasswordUsuario} className="flex flex-col gap-2.5">
        <label className="flex flex-col gap-0.5 text-xs">
          Usuario
          <select
            name="usuario"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            className="rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900"
          >
            <option value="ADMIN">Admin</option>
            {apartamentos.map((apto) => (
              <option key={apto.id} value={apto.codigo}>
                {apto.codigo}
              </option>
            ))}
          </select>
        </label>

        {esAdmin && (
          <label className="flex flex-col gap-0.5 text-xs">
            Contraseña actual
            <input
              name="passwordActual"
              type="password"
              required
              className="rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900"
            />
          </label>
        )}

        <label className="flex flex-col gap-0.5 text-xs">
          Nueva contraseña
          <input
            name="passwordNueva"
            type="password"
            required
            minLength={4}
            className="rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900"
          />
        </label>
        <label className="flex flex-col gap-0.5 text-xs">
          Confirmar nueva contraseña
          <input
            name="passwordConfirmar"
            type="password"
            required
            minLength={4}
            className="rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900"
          />
        </label>
        <button className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700">
          Cambiar contraseña
        </button>
      </form>
    </div>
  );
}
