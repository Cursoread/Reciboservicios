-- Credenciales de acceso (admin y apartamentos) para Recibos del Edificio.
--
-- Alcance: SOLO autenticación. El resto de los datos (periodos, recibos,
-- pagos, comprobantes) se sigue guardando en data/db.json como hasta ahora.
-- Estas tablas solo se leen/escriben desde el servidor (Server Actions) con
-- la "secret key" de Supabase, nunca desde el navegador, por eso no hace
-- falta ninguna policy de RLS que permita acceso público: dejamos RLS
-- activado y sin policies, así el acceso queda cerrado para cualquier
-- clave que no sea la secret key (que siempre puede saltarse RLS).
--
-- Cómo usarlo: copia y pega todo este archivo en Supabase → SQL Editor →
-- Run. Se puede correr más de una vez sin error (usa IF NOT EXISTS).

create table if not exists admin_credenciales (
  id bigint generated always as identity primary key,
  username text not null unique,
  password_hash text not null,
  updated_at timestamptz not null default now()
);

create table if not exists apartamento_credenciales (
  id bigint generated always as identity primary key,
  apartamento_id text not null unique,
  codigo text not null unique,
  password_hash text not null,
  updated_at timestamptz not null default now()
);

alter table admin_credenciales enable row level security;
alter table apartamento_credenciales enable row level security;

-- Sin policies a propósito: nadie puede leer/escribir estas tablas con la
-- publishable key. Solo el servidor, usando la secret key, puede hacerlo.

-- Semilla inicial: mismos hashes que ya tiene hoy data/db.json (admin =
-- "asd123", apartamentos = "123"), para que el cambio a Supabase sea
-- transparente y nadie pierda acceso. Los password_hash son
-- salt:hash-scrypt, generados con src/lib/auth.js — es el mismo algoritmo
-- que usa la app para verificar, así que estos valores ya son válidos.

insert into admin_credenciales (username, password_hash) values
  ('admin', '152954b02302117caa24cb9d5ff96f46:c3b0249ae256ee400131bd12759bb5246e1837cd77d89603960e22090bf3dda5c46ec8d2b6fee3e59dba37d80b3d12dd43904778987ffdb21752f76418211af0')
on conflict (username) do nothing;

insert into apartamento_credenciales (apartamento_id, codigo, password_hash) values
  ('76e7f2ce-d3b3-46dd-8fa6-0b567e04c12d', 'P1', '25ae2203a3badc0e4f704cd7a5e7b804:c1dcdfbeb70c18a3f1d444956721ae301d3d8ceea43c967362c4710e6c6ca5bf40ac4ad3b0eb069a2345203553d8e82dffa40539cd54767ea39cb799b4a6c9d7'),
  ('0528de4a-ea9a-48d0-a94a-a3b63ee2b5f8', 'P2', 'e3960cf46b3a73201c22779d3ada51c6:c9a7bb920050077222c9fffd888ae6514401c385d17e11021dc1a33bd06cb5e643fc0e8215c50c1289e980988766d0199d220e3fcfbb35cfaea3313873555165'),
  ('9cc0107f-3946-4baf-b21d-55df764308f0', 'P3', '7efc4fd1f48769567e9a2f2ae4018a9d:94753d2c74967ed0b6edd01eeb16b069c2dd95e482c75e1d0d18b21e7ca708e0ef0475d7c674eaf05f5776821875a4f24377268b21abc7f0f673ec15c30c9caf'),
  ('4929527a-27b5-42a8-8b30-b7fbd6434d7e', 'P4-1', 'e99fdfd5b2dbd4d8459ffeb450bdc6dd:6061eb861e80e37e1ed80d49118cac05bdae6e2e8f48f901c1940de81d255803a83503174d620567f5153e9930db241538c99609d8594a3fce99aeb09e6453d4'),
  ('699084d3-f357-40a5-8a66-79364be68d02', 'P4-2', 'b54f3f9a339a7402973636deade3bcd3:0d59db90a3de11d7b8bfc96f510151a473a0a4caf1660174bc4820dd5ebefcf6f0afb0d72831e63d9e253a642dde83915b41647f041a8847f87d7646094886df')
on conflict (apartamento_id) do nothing;
