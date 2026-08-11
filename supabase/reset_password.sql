-- ============================================================
-- Recuperación de contraseña por email
-- Corré esto en Supabase → SQL Editor (se puede correr más de una vez).
-- ============================================================

-- Email de contacto de cada cuenta (nullable: mientras no se cargue,
-- ese usuario simplemente no puede usar "Olvidé mi contraseña").
alter table admin_credenciales add column if not exists email text;
alter table apartamento_credenciales add column if not exists email text;

-- Tokens de un solo uso para restablecer contraseña. `token_hash` es un
-- hash SHA-256 del token real (el token en texto plano solo se manda por
-- email, nunca se guarda en la base de datos).
create table if not exists password_reset_tokens (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('admin', 'apto')),
  referencia text not null, -- username del admin, o apartamento_id del apto
  token_hash text not null,
  creado_en timestamptz not null default now(),
  expira_en timestamptz not null,
  usado boolean not null default false
);

create index if not exists idx_reset_tokens_hash on password_reset_tokens (token_hash);

alter table password_reset_tokens enable row level security;
-- Sin policies a propósito: solo el servidor (secret key) puede leer/escribir,
-- mismo criterio que el resto de las tablas de credenciales.
