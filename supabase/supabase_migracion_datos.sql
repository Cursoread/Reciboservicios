-- ============================================================
-- Migración de data/db.json a Supabase
-- Corre esto DESPUÉS del schema de credenciales que ya tenías.
-- Se puede correr más de una vez: usa IF NOT EXISTS y upserts.
-- ============================================================

create table if not exists apartamentos (
  id uuid primary key,
  codigo text not null unique,
  nombre text not null,
  piso int not null,
  personas_base int not null default 0,
  activo boolean not null default true,
  familia text
);

insert into apartamentos (id, codigo, nombre, piso, personas_base, activo, familia) values
('ea84155b-e150-4c29-8cdf-2567e9f33268', 'P1', 'Apto 1', 1, 12, true, 'Andrea'),
('133b454b-dc02-4a93-bd0f-516c8b112799', 'P2', 'Apto 2', 2, 3, true, 'Rusinque'),
('da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 'P3', 'Apto 3', 3, 4, true, 'Luigy'),
('10afdc23-69e9-47c9-9277-dacce2f09327', 'P4-1', 'Apto 4.1', 4, 1, true, 'Brainer'),
('4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 'P4-2', 'Apto 4.2', 4, 2, true, 'Manjarez')
on conflict (id) do update set
  codigo = excluded.codigo, nombre = excluded.nombre, piso = excluded.piso,
  personas_base = excluded.personas_base, activo = excluded.activo, familia = excluded.familia;

create table if not exists periodos (
  id uuid primary key,
  etiqueta text not null,
  fecha_inicio date not null,
  fecha_fin date not null,
  cerrado boolean not null default false,
  es_actual boolean not null default false,
  activo boolean not null default false,
  activo_recibos boolean not null default false,
  activo_apto boolean not null default false,
  permite_comprobante boolean not null default true
);

insert into periodos (id, etiqueta, fecha_inicio, fecha_fin, cerrado, es_actual, activo, activo_recibos, activo_apto, permite_comprobante) values
('f1a2b3c4-d5e6-4a7b-8c9d-000000000801', 'Agosto 2026', '2026-08-01', '2026-08-30', false, false, true, true, true, true),
('e6b7c8de-401f-4424-9b09-2ebb516fa830', 'Julio 2026', '2026-07-01', '2026-07-30', false, true, true, true, true, true),
('f1a2b3c4-d5e6-4a7b-8c9d-000000000601', 'Junio 2026', '2026-06-01', '2026-06-30', false, false, true, true, true, false),
('f1a2b3c4-d5e6-4a7b-8c9d-000000000501', 'Mayo 2026', '2026-05-01', '2026-05-30', false, false, false, false, true, true),
('68130fb8-8947-4aa9-a654-70c1bcbcc5ed', 'Enero 2026', '2026-01-01', '2026-01-30', false, false, false, false, false, true),
('67e9b7db-f4f5-4b95-ab81-564d7f1c194f', 'Febrero 2026', '2026-02-01', '2026-03-02', false, false, false, false, false, true),
('544ad66f-57fd-4b7a-9a99-138bdfc2f677', 'Septiembre 2026', '2026-09-01', '2026-09-30', false, false, false, false, false, true),
('062cb471-9b27-455b-a317-f751afa53ddd', 'Marzo 2026', '2026-03-01', '2026-03-30', false, false, false, false, false, true),
('afe95025-9c72-41da-9c40-5692be06d6d1', 'Abril 2026', '2026-04-01', '2026-04-30', false, false, false, false, false, true),
('fbda9596-cb1c-45ef-a5e8-9cf12d7063c8', 'Octubre 2026', '2026-10-01', '2026-10-30', false, false, false, false, false, true),
('ebbd57f6-d60a-4db3-a1f2-eab0e260b812', 'Noviembre 2026', '2026-11-01', '2026-11-30', false, false, false, false, false, true),
('43cfdd87-8968-4cc8-bb6c-a8e79975cb11', 'Diciembre 2026', '2026-12-01', '2026-12-30', false, false, false, false, false, true)
on conflict (id) do update set
  etiqueta = excluded.etiqueta, fecha_inicio = excluded.fecha_inicio, fecha_fin = excluded.fecha_fin,
  cerrado = excluded.cerrado, es_actual = excluded.es_actual, activo = excluded.activo,
  activo_recibos = excluded.activo_recibos, activo_apto = excluded.activo_apto, permite_comprobante = excluded.permite_comprobante;

create table if not exists ocupaciones (
  id uuid primary key,
  apartamento_id uuid not null references apartamentos(id) on delete cascade,
  periodo_id uuid not null references periodos(id) on delete cascade,
  fecha_inicio date not null,
  fecha_fin date not null,
  num_personas int not null default 0,
  nota text
);

insert into ocupaciones (id, apartamento_id, periodo_id, fecha_inicio, fecha_fin, num_personas, nota) values
('cb38d412-48aa-43e4-bcf1-f10983bf6d4b', '133b454b-dc02-4a93-bd0f-516c8b112799', 'e6b7c8de-401f-4424-9b09-2ebb516fa830', '2026-07-01', '2026-07-30', 3, NULL),
('8af3b850-03a2-4d6a-9827-8af96249799a', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 'e6b7c8de-401f-4424-9b09-2ebb516fa830', '2026-07-01', '2026-07-14', 4, 'Ocupación inicial del mes'),
('e43b7928-5084-408a-9334-e79ddf8c63b9', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 'e6b7c8de-401f-4424-9b09-2ebb516fa830', '2026-07-15', '2026-07-30', 2, 'Demo: 2 personas se mudaron el día 15 (mismo patrón del ejemplo ''Piso 12'')'),
('f93253d9-d70b-47eb-93fd-4eda04f69b82', '10afdc23-69e9-47c9-9277-dacce2f09327', 'e6b7c8de-401f-4424-9b09-2ebb516fa830', '2026-07-01', '2026-07-30', 1, NULL),
('5884057c-7e18-4b18-8415-84fed9975af6', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 'e6b7c8de-401f-4424-9b09-2ebb516fa830', '2026-07-01', '2026-07-30', 2, NULL),
('e35a63c1-9a99-4bdd-83e8-6ad5ca4fedaa', 'ea84155b-e150-4c29-8cdf-2567e9f33268', '68130fb8-8947-4aa9-a654-70c1bcbcc5ed', '2026-01-01', '2026-01-30', 4, NULL),
('e72ed764-6374-4c7d-b2df-3c38a08e9d05', '133b454b-dc02-4a93-bd0f-516c8b112799', '68130fb8-8947-4aa9-a654-70c1bcbcc5ed', '2026-01-01', '2026-01-30', 3, NULL),
('32097e57-7389-4a7a-940d-f56b1322719d', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', '68130fb8-8947-4aa9-a654-70c1bcbcc5ed', '2026-01-01', '2026-01-30', 4, NULL),
('2dc3c6f6-b559-4e91-994c-a81e6ba68daf', '10afdc23-69e9-47c9-9277-dacce2f09327', '68130fb8-8947-4aa9-a654-70c1bcbcc5ed', '2026-01-01', '2026-01-30', 1, NULL),
('e6ed5041-6542-425d-a247-38dab21c8f42', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', '68130fb8-8947-4aa9-a654-70c1bcbcc5ed', '2026-01-01', '2026-01-30', 2, NULL),
('669285d1-75d1-4ee9-a5c2-7c0482be8cf4', 'ea84155b-e150-4c29-8cdf-2567e9f33268', '67e9b7db-f4f5-4b95-ab81-564d7f1c194f', '2026-02-01', '2026-03-02', 4, NULL),
('fdbdb3d2-256c-4ea1-8d47-0952456f6072', '133b454b-dc02-4a93-bd0f-516c8b112799', '67e9b7db-f4f5-4b95-ab81-564d7f1c194f', '2026-02-01', '2026-03-02', 3, NULL),
('33f974f6-6e13-4e7a-b442-016767c6294b', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', '67e9b7db-f4f5-4b95-ab81-564d7f1c194f', '2026-02-01', '2026-03-02', 4, NULL),
('b9875828-9686-44e3-84ab-2d33429602b5', '10afdc23-69e9-47c9-9277-dacce2f09327', '67e9b7db-f4f5-4b95-ab81-564d7f1c194f', '2026-02-01', '2026-03-02', 1, NULL),
('7cfdc660-30c1-46be-b3c0-ab6bdaa4c961', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', '67e9b7db-f4f5-4b95-ab81-564d7f1c194f', '2026-02-01', '2026-03-02', 2, NULL),
('11bc0b6d-6151-4e94-8221-ddd3403395dc', 'ea84155b-e150-4c29-8cdf-2567e9f33268', '544ad66f-57fd-4b7a-9a99-138bdfc2f677', '2026-09-01', '2026-09-30', 4, NULL),
('a0386b76-0ebe-46eb-8d30-ff575f899d1f', '133b454b-dc02-4a93-bd0f-516c8b112799', '544ad66f-57fd-4b7a-9a99-138bdfc2f677', '2026-09-01', '2026-09-30', 3, NULL),
('90f50148-c652-4425-804e-3e6ec7c875ce', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', '544ad66f-57fd-4b7a-9a99-138bdfc2f677', '2026-09-01', '2026-09-30', 4, NULL),
('ef4554e9-a3ed-46d7-9a4c-18024bf1a280', '10afdc23-69e9-47c9-9277-dacce2f09327', '544ad66f-57fd-4b7a-9a99-138bdfc2f677', '2026-09-01', '2026-09-30', 1, NULL),
('24b3cd40-1e04-4e90-a9fd-d563df3eb499', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', '544ad66f-57fd-4b7a-9a99-138bdfc2f677', '2026-09-01', '2026-09-30', 2, NULL),
('04f872b1-5511-439f-ae59-5ff9af9079c0', 'ea84155b-e150-4c29-8cdf-2567e9f33268', '062cb471-9b27-455b-a317-f751afa53ddd', '2026-03-01', '2026-03-30', 4, NULL),
('2d6cdd70-a745-4584-9a6b-7191b298a00d', '133b454b-dc02-4a93-bd0f-516c8b112799', '062cb471-9b27-455b-a317-f751afa53ddd', '2026-03-01', '2026-03-30', 3, NULL),
('5c3d5239-8920-4ebf-b82e-b10b1ff4fa86', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', '062cb471-9b27-455b-a317-f751afa53ddd', '2026-03-01', '2026-03-30', 4, NULL),
('59a3c234-a731-4ded-9944-20b7e440a93f', '10afdc23-69e9-47c9-9277-dacce2f09327', '062cb471-9b27-455b-a317-f751afa53ddd', '2026-03-01', '2026-03-30', 1, NULL),
('a606ce9b-38c0-4279-bad7-fad7bfbe2e35', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', '062cb471-9b27-455b-a317-f751afa53ddd', '2026-03-01', '2026-03-30', 2, NULL),
('645f8809-2454-4bcf-86d1-c778ba8e5436', 'ea84155b-e150-4c29-8cdf-2567e9f33268', 'afe95025-9c72-41da-9c40-5692be06d6d1', '2026-04-01', '2026-04-30', 4, NULL),
('ba511dcf-e8a9-48a0-b72c-2d8d7778230c', '133b454b-dc02-4a93-bd0f-516c8b112799', 'afe95025-9c72-41da-9c40-5692be06d6d1', '2026-04-01', '2026-04-30', 3, NULL),
('f892f2ef-82da-43a0-8c00-d388ba187f59', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 'afe95025-9c72-41da-9c40-5692be06d6d1', '2026-04-01', '2026-04-30', 4, NULL),
('c3338a0a-21cf-4ca3-bb2a-770565e2b7dd', '10afdc23-69e9-47c9-9277-dacce2f09327', 'afe95025-9c72-41da-9c40-5692be06d6d1', '2026-04-01', '2026-04-30', 1, NULL),
('f87b7e09-959a-477c-9b53-f614d36aaad6', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 'afe95025-9c72-41da-9c40-5692be06d6d1', '2026-04-01', '2026-04-30', 2, NULL),
('c0d00770-98c9-4588-a4e3-456d54afe2b2', 'ea84155b-e150-4c29-8cdf-2567e9f33268', 'fbda9596-cb1c-45ef-a5e8-9cf12d7063c8', '2026-10-01', '2026-10-30', 4, NULL),
('b6f42235-6513-4da8-b6fe-334d1aa8c781', '133b454b-dc02-4a93-bd0f-516c8b112799', 'fbda9596-cb1c-45ef-a5e8-9cf12d7063c8', '2026-10-01', '2026-10-30', 3, NULL),
('b96196db-15ed-4a5e-8a8d-33fb3d8d0339', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 'fbda9596-cb1c-45ef-a5e8-9cf12d7063c8', '2026-10-01', '2026-10-30', 4, NULL),
('e0f43bbc-b3be-43db-8175-c2816d0dce3c', '10afdc23-69e9-47c9-9277-dacce2f09327', 'fbda9596-cb1c-45ef-a5e8-9cf12d7063c8', '2026-10-01', '2026-10-30', 1, NULL),
('a4b73d49-3d86-4a06-9156-b4591f6d5a0a', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 'fbda9596-cb1c-45ef-a5e8-9cf12d7063c8', '2026-10-01', '2026-10-30', 2, NULL),
('02c103ec-b07e-42dd-8571-d89e45f1aa5f', 'ea84155b-e150-4c29-8cdf-2567e9f33268', 'ebbd57f6-d60a-4db3-a1f2-eab0e260b812', '2026-11-01', '2026-11-30', 4, NULL),
('39a7b7f5-4f29-43b4-96ce-0be2c22cddd1', '133b454b-dc02-4a93-bd0f-516c8b112799', 'ebbd57f6-d60a-4db3-a1f2-eab0e260b812', '2026-11-01', '2026-11-30', 3, NULL),
('a3cb8ede-441c-4a57-b6b5-8e76f9f884c5', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 'ebbd57f6-d60a-4db3-a1f2-eab0e260b812', '2026-11-01', '2026-11-30', 4, NULL),
('0792ce0e-5d80-4ab4-bdef-6b22c7ebff94', '10afdc23-69e9-47c9-9277-dacce2f09327', 'ebbd57f6-d60a-4db3-a1f2-eab0e260b812', '2026-11-01', '2026-11-30', 1, NULL),
('05645587-96d6-445a-8149-c48c019fa12b', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 'ebbd57f6-d60a-4db3-a1f2-eab0e260b812', '2026-11-01', '2026-11-30', 2, NULL),
('ab4dc07a-7a43-422b-b28e-2b15571c87bd', 'ea84155b-e150-4c29-8cdf-2567e9f33268', '43cfdd87-8968-4cc8-bb6c-a8e79975cb11', '2026-12-01', '2026-12-30', 4, NULL),
('68617cdb-71f1-4a63-be64-8218780d9240', '133b454b-dc02-4a93-bd0f-516c8b112799', '43cfdd87-8968-4cc8-bb6c-a8e79975cb11', '2026-12-01', '2026-12-30', 3, NULL),
('7793eb8f-0ded-4236-83ad-de5aa139f18a', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', '43cfdd87-8968-4cc8-bb6c-a8e79975cb11', '2026-12-01', '2026-12-30', 4, NULL),
('792a72ac-9a68-4d73-8acd-90911bba97ea', '10afdc23-69e9-47c9-9277-dacce2f09327', '43cfdd87-8968-4cc8-bb6c-a8e79975cb11', '2026-12-01', '2026-12-30', 1, NULL),
('95f1786a-f1ee-4c17-b746-52d01bcadd12', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', '43cfdd87-8968-4cc8-bb6c-a8e79975cb11', '2026-12-01', '2026-12-30', 2, NULL),
('1af78a55-f37a-444b-a3ae-22115410336d', 'ea84155b-e150-4c29-8cdf-2567e9f33268', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000601', '2026-06-01', '2026-06-30', 4, NULL),
('89526e49-52dc-4f21-9927-7f44cf4e73d7', '133b454b-dc02-4a93-bd0f-516c8b112799', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000601', '2026-06-01', '2026-06-30', 3, NULL),
('6a80d316-42e7-4baa-bcc5-7aaeaad9a125', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000601', '2026-06-01', '2026-06-30', 4, NULL),
('b2a16b2f-4f87-4883-88d6-f8b47d63237a', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000601', '2026-06-01', '2026-06-30', 2, NULL),
('e550d16e-42cd-4296-839c-07ce010f23c4', '10afdc23-69e9-47c9-9277-dacce2f09327', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000601', '2026-06-01', '2026-06-30', 1, NULL),
('d779e7e0-c2ac-4352-abbb-dd7e3c00e630', 'ea84155b-e150-4c29-8cdf-2567e9f33268', 'e6b7c8de-401f-4424-9b09-2ebb516fa830', '2026-07-01', '2026-07-30', 4, NULL),
('968e2c53-e48a-47f6-89f2-258e41b23dc8', 'ea84155b-e150-4c29-8cdf-2567e9f33268', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000801', '2026-08-01', '2026-08-30', 12, 'Nuevos'),
('5f17197f-eea5-44d7-856b-05444cf1134d', '133b454b-dc02-4a93-bd0f-516c8b112799', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000801', '2026-08-01', '2026-08-30', 3, NULL),
('7667443f-92f7-4ee1-bc9c-913e5f010fcb', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000801', '2026-08-01', '2026-08-30', 4, NULL),
('5384632a-e1ba-4e9a-9d80-fb0acd6bb9ee', '10afdc23-69e9-47c9-9277-dacce2f09327', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000801', '2026-08-01', '2026-08-30', 1, NULL),
('08a206ea-9b96-4c52-b154-58765e32026c', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000801', '2026-08-01', '2026-08-30', 2, NULL)
on conflict (id) do update set
  apartamento_id = excluded.apartamento_id, periodo_id = excluded.periodo_id,
  fecha_inicio = excluded.fecha_inicio, fecha_fin = excluded.fecha_fin,
  num_personas = excluded.num_personas, nota = excluded.nota;

create table if not exists recibos (
  id uuid primary key,
  periodo_id uuid not null references periodos(id) on delete cascade,
  tipo_servicio text not null,
  monto_total numeric not null,
  fecha_registro timestamptz not null default now(),
  factura_url text
);

insert into recibos (id, periodo_id, tipo_servicio, monto_total, fecha_registro, factura_url) values
('1160d3e6-5253-40d4-8062-11ac8067f0bf', 'e6b7c8de-401f-4424-9b09-2ebb516fa830', 'AGUA', 200000, '2026-07-25T05:46:43.562Z', '/uploads/factura-1160d3e6-5253-40d4-8062-11ac8067f0bf-1785042787874-AGUA2.png'),
('0e8c0060-2ee2-4c27-a1a2-f38f8c682ebe', 'e6b7c8de-401f-4424-9b09-2ebb516fa830', 'LUZ', 780000, '2026-07-25T05:46:43.562Z', '/uploads/factura-0e8c0060-2ee2-4c27-a1a2-f38f8c682ebe-1784972951898-N1.jpeg'),
('7d22452f-ff54-4f66-bc4c-8230ed7b4d30', 'e6b7c8de-401f-4424-9b09-2ebb516fa830', 'GAS', 260000, '2026-07-25T05:46:43.562Z', NULL),
('b82a8c38-0ce3-464b-8810-bc8d0c3a9a84', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000601', 'AGUA', 800000, '2026-07-26T06:20:15.758Z', '/uploads/factura-b82a8c38-0ce3-464b-8810-bc8d0c3a9a84-1785048229060-AGUA2.png'),
('c605d330-f746-4753-b549-d63530e2e223', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000801', 'AGUA', 888888, '2026-08-09T18:44:01.658Z', '/uploads/factura-c605d330-f746-4753-b549-d63530e2e223-1786301447414-AGUA_AGOSTO.png'),
('499b4d9a-752f-47ff-9c7f-18ca40500d12', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000801', 'GAS', 50000, '2026-08-09T18:46:08.700Z', '/uploads/factura-499b4d9a-752f-47ff-9c7f-18ca40500d12-1786301657755-GAS_AGOST0.png'),
('20be4ef9-5ea5-47ee-849a-770e1428dab5', 'f1a2b3c4-d5e6-4a7b-8c9d-000000000801', 'LUZ', 100000, '2026-08-09T18:46:10.602Z', '/uploads/factura-20be4ef9-5ea5-47ee-849a-770e1428dab5-1786301597441-LUZ_AGOST0.png')
on conflict (id) do update set
  periodo_id = excluded.periodo_id, tipo_servicio = excluded.tipo_servicio,
  monto_total = excluded.monto_total, fecha_registro = excluded.fecha_registro, factura_url = excluded.factura_url;

create table if not exists detalles (
  id uuid primary key,
  recibo_id uuid not null references recibos(id) on delete cascade,
  apartamento_id uuid not null references apartamentos(id) on delete cascade,
  persona_dias int not null default 0,
  proporcion numeric not null default 0,
  monto_a_pagar numeric not null default 0
);

insert into detalles (id, recibo_id, apartamento_id, persona_dias, proporcion, monto_a_pagar) values
('b9130df7-8035-4534-a530-a55f92822fd5', '1160d3e6-5253-40d4-8062-11ac8067f0bf', 'ea84155b-e150-4c29-8cdf-2567e9f33268', 120, 0.30927835051546393, 61855.67),
('b5372929-02ee-4aa7-84b1-a3e01d7df285', '1160d3e6-5253-40d4-8062-11ac8067f0bf', '133b454b-dc02-4a93-bd0f-516c8b112799', 90, 0.23195876288659795, 46391.75),
('c8aabbd9-6daf-48fe-b25b-5823a5393442', '1160d3e6-5253-40d4-8062-11ac8067f0bf', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 88, 0.2268041237113402, 45360.82),
('c2674f51-1ac4-44d4-a4d9-195bc1aaac17', '1160d3e6-5253-40d4-8062-11ac8067f0bf', '10afdc23-69e9-47c9-9277-dacce2f09327', 30, 0.07731958762886598, 15463.92),
('e7e9a407-8ada-4a8a-b4c3-904ea4b8837c', '1160d3e6-5253-40d4-8062-11ac8067f0bf', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 60, 0.15463917525773196, 30927.84),
('5dbe9faf-ef4c-47e5-b6c3-a435bb29749a', '0e8c0060-2ee2-4c27-a1a2-f38f8c682ebe', 'ea84155b-e150-4c29-8cdf-2567e9f33268', 120, 0.30927835051546393, 241237.1),
('208d9187-bb96-4b94-a1d0-052def062e79', '0e8c0060-2ee2-4c27-a1a2-f38f8c682ebe', '133b454b-dc02-4a93-bd0f-516c8b112799', 90, 0.23195876288659795, 180927.84),
('0a4cde35-e4ff-44fd-86aa-6ea2519cfdc3', '0e8c0060-2ee2-4c27-a1a2-f38f8c682ebe', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 88, 0.2268041237113402, 176907.22),
('1f15a3da-3c79-4453-b9d2-5154494daac9', '0e8c0060-2ee2-4c27-a1a2-f38f8c682ebe', '10afdc23-69e9-47c9-9277-dacce2f09327', 30, 0.07731958762886598, 60309.28),
('f6b815d5-7d73-4a6e-8ff9-b0d9f5ea2697', '0e8c0060-2ee2-4c27-a1a2-f38f8c682ebe', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 60, 0.15463917525773196, 120618.56),
('f35d5bf1-4526-4648-8d66-d0b32d115278', '7d22452f-ff54-4f66-bc4c-8230ed7b4d30', 'ea84155b-e150-4c29-8cdf-2567e9f33268', 120, 0.30927835051546393, 80412.37),
('225786e8-78c5-44f3-a0fc-0bec71a260ac', '7d22452f-ff54-4f66-bc4c-8230ed7b4d30', '133b454b-dc02-4a93-bd0f-516c8b112799', 90, 0.23195876288659795, 60309.28),
('74ab2844-ef26-446e-8902-83dd00ac0923', '7d22452f-ff54-4f66-bc4c-8230ed7b4d30', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 88, 0.2268041237113402, 58969.07),
('c7e92478-74a2-4364-b8fc-3c0d8bca5d9e', '7d22452f-ff54-4f66-bc4c-8230ed7b4d30', '10afdc23-69e9-47c9-9277-dacce2f09327', 30, 0.07731958762886598, 20103.09),
('eea53ca5-4cfa-4eb3-80d1-64631b1c102f', '7d22452f-ff54-4f66-bc4c-8230ed7b4d30', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 60, 0.15463917525773196, 40206.19),
('eb260ded-8990-4518-ba10-e7732b5d5f89', 'b82a8c38-0ce3-464b-8810-bc8d0c3a9a84', 'ea84155b-e150-4c29-8cdf-2567e9f33268', 120, 0.2857142857142857, 228571.43),
('d85ecada-0a69-46f5-8448-1354a0e73bc1', 'b82a8c38-0ce3-464b-8810-bc8d0c3a9a84', '133b454b-dc02-4a93-bd0f-516c8b112799', 90, 0.21428571428571427, 171428.57),
('299272b8-d504-47ad-91a2-3dffc93f8413', 'b82a8c38-0ce3-464b-8810-bc8d0c3a9a84', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 120, 0.2857142857142857, 228571.43),
('b41b7494-4ad7-4913-a16d-3b13854a8d84', 'b82a8c38-0ce3-464b-8810-bc8d0c3a9a84', '10afdc23-69e9-47c9-9277-dacce2f09327', 30, 0.07142857142857142, 57142.86),
('8effddd3-f4b4-4958-952f-50400ac81678', 'b82a8c38-0ce3-464b-8810-bc8d0c3a9a84', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 60, 0.14285714285714285, 114285.71),
('1514f2b9-8515-4671-a845-5463cfe770ff', 'c605d330-f746-4753-b549-d63530e2e223', 'ea84155b-e150-4c29-8cdf-2567e9f33268', 360, 0.5454545454545454, 484848),
('96b91264-1658-43f9-a9c5-7de1881b2d93', 'c605d330-f746-4753-b549-d63530e2e223', '133b454b-dc02-4a93-bd0f-516c8b112799', 90, 0.13636363636363635, 121212),
('6d63fcdb-aec4-4cf4-8db6-3f0ff93da58c', 'c605d330-f746-4753-b549-d63530e2e223', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 120, 0.18181818181818182, 161616),
('6cb1d270-3baf-41bf-99f9-268f3da8ceb3', 'c605d330-f746-4753-b549-d63530e2e223', '10afdc23-69e9-47c9-9277-dacce2f09327', 30, 0.045454545454545456, 40404),
('a2579621-673f-46ad-b7df-aca4a68cb910', 'c605d330-f746-4753-b549-d63530e2e223', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 60, 0.09090909090909091, 80808),
('f6032563-82b8-442c-b1c2-5453a7cd64a0', '499b4d9a-752f-47ff-9c7f-18ca40500d12', 'ea84155b-e150-4c29-8cdf-2567e9f33268', 360, 0.5454545454545454, 27272.73),
('c87a4893-2393-4222-8890-46cedffe0f51', '499b4d9a-752f-47ff-9c7f-18ca40500d12', '133b454b-dc02-4a93-bd0f-516c8b112799', 90, 0.13636363636363635, 6818.18),
('e8fbaf3c-2111-4b07-bd74-d763d3053b9d', '499b4d9a-752f-47ff-9c7f-18ca40500d12', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 120, 0.18181818181818182, 9090.91),
('680a5078-d137-4ba9-975b-482160b09536', '499b4d9a-752f-47ff-9c7f-18ca40500d12', '10afdc23-69e9-47c9-9277-dacce2f09327', 30, 0.045454545454545456, 2272.73),
('312bb080-fe66-47d0-871b-91c29e16289c', '499b4d9a-752f-47ff-9c7f-18ca40500d12', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 60, 0.09090909090909091, 4545.45),
('7497c2cd-4cef-430a-9503-e35182089e23', '20be4ef9-5ea5-47ee-849a-770e1428dab5', 'ea84155b-e150-4c29-8cdf-2567e9f33268', 360, 0.5454545454545454, 54545.46),
('5bb8cb67-64f2-49d9-83ca-69bd25a5a273', '20be4ef9-5ea5-47ee-849a-770e1428dab5', '133b454b-dc02-4a93-bd0f-516c8b112799', 90, 0.13636363636363635, 13636.36),
('21d345c6-8f27-4e51-bd26-4539ad928042', '20be4ef9-5ea5-47ee-849a-770e1428dab5', 'da5e7a67-c8fa-4efc-bfd8-a949e3d79f31', 120, 0.18181818181818182, 18181.82),
('e46bd1c1-ed6d-4907-85d8-3a15e9771d2c', '20be4ef9-5ea5-47ee-849a-770e1428dab5', '10afdc23-69e9-47c9-9277-dacce2f09327', 30, 0.045454545454545456, 4545.45),
('c2b431d3-3057-46d8-b276-b7a5c9560133', '20be4ef9-5ea5-47ee-849a-770e1428dab5', '4e38a37c-54bf-4aaa-9e19-00d6b94b1519', 60, 0.09090909090909091, 9090.91)
on conflict (id) do update set
  recibo_id = excluded.recibo_id, apartamento_id = excluded.apartamento_id,
  persona_dias = excluded.persona_dias, proporcion = excluded.proporcion, monto_a_pagar = excluded.monto_a_pagar;

create table if not exists pagos (
  id uuid primary key,
  detalle_id uuid not null references detalles(id) on delete cascade,
  estado text not null default 'PENDIENTE',
  monto numeric,
  fecha_pago date,
  comprobante_url text,
  metodo text,
  fecha_subida_comprobante date,
  comentario_admin text,
  descarga_habilitada boolean not null default true,
  oculto_para_apto boolean not null default false
);

insert into pagos (id, detalle_id, estado, monto, fecha_pago, comprobante_url, metodo, fecha_subida_comprobante, comentario_admin, descarga_habilitada, oculto_para_apto) values
('6901c9a6-a7be-4eca-b3c4-31228494c072', 'b9130df7-8035-4534-a530-a55f92822fd5', 'PAGADO', 139175.26, '2026-07-26', '/uploads/P1-1784965613797-N1.jpeg', NULL, '2026-07-25', NULL, true, false),
('04755cbf-341f-41a1-8046-65d3646a0c0b', 'b5372929-02ee-4aa7-84b1-a3e01d7df285', 'PENDIENTE', NULL, NULL, '/uploads/P2-1784961884092-P2_AGUA.png', NULL, '2026-07-25', NULL, true, false),
('e7d497c6-643c-4978-8cee-6981345aee2e', 'c8aabbd9-6daf-48fe-b25b-5823a5393442', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('30a02bd4-c2c0-4141-826b-313ccb3e38d3', 'c2674f51-1ac4-44d4-a4d9-195bc1aaac17', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('f2868bc1-f515-4b36-ae73-2b34debd0cc9', 'e7e9a407-8ada-4a8a-b4c3-904ea4b8837c', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('044f45ba-461f-4e4d-bd01-0ae91f449bec', '5dbe9faf-ef4c-47e5-b6c3-a435bb29749a', 'PENDIENTE', NULL, '2026-07-25', '/uploads/P1-1784965634646-N2.jpeg', NULL, '2026-07-25', NULL, true, false),
('0e5fc063-882f-4a98-8ec6-2ea87d876f85', '208d9187-bb96-4b94-a1d0-052def062e79', 'PENDIENTE', NULL, NULL, '/uploads/P2-1784961885711-p2_LUZ.png', NULL, '2026-07-25', NULL, true, false),
('d25db9d2-5cfc-4a59-ae43-3f5b12bb8c27', '0a4cde35-e4ff-44fd-86aa-6ea2519cfdc3', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('ef2aad8d-37eb-448b-8112-94472df79d32', '1f15a3da-3c79-4453-b9d2-5154494daac9', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('af334488-a4aa-4919-b5c7-85183d2e13ac', 'f6b815d5-7d73-4a6e-8ff9-b0d9f5ea2697', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('469234e6-1866-4f1c-aa18-fccac48f96ce', 'f35d5bf1-4526-4648-8d66-d0b32d115278', 'PENDIENTE', NULL, '2026-07-25', '/uploads/P1-1784967813727-N1.jpeg', NULL, '2026-07-25', 'al dia ', false, true),
('05b77990-32e1-4bac-abac-d1004a4b0aa0', '225786e8-78c5-44f3-a0fc-0bec71a260ac', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('3c92f09f-6094-4948-a362-743100a495f9', '74ab2844-ef26-446e-8902-83dd00ac0923', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('ff3dedc7-7bff-44cb-9977-4db28cc37779', 'c7e92478-74a2-4364-b8fc-3c0d8bca5d9e', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('f29788db-45fd-481d-ac71-15d134fefbb0', 'eea53ca5-4cfa-4eb3-80d1-64631b1c102f', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('59a5f5e8-7290-420a-90c7-f29c9742088d', 'eb260ded-8990-4518-ba10-e7732b5d5f89', 'PENDIENTE', NULL, '2026-07-26', NULL, NULL, NULL, NULL, true, false),
('2542fea3-97ab-4976-b969-ee7fb7bbe34b', 'd85ecada-0a69-46f5-8448-1354a0e73bc1', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('4ccc3e57-330f-4554-ad85-f0a7f7db3ed0', '299272b8-d504-47ad-91a2-3dffc93f8413', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('d6d08492-816d-418f-bc83-091fdfa8bf2e', 'b41b7494-4ad7-4913-a16d-3b13854a8d84', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('7cc82215-76f5-4616-88a9-e1c2bd8f4230', '8effddd3-f4b4-4958-952f-50400ac81678', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('3a4e957b-22fd-4367-b362-cb14fe1d3f2a', '1514f2b9-8515-4671-a845-5463cfe770ff', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('8d67aee3-9cfe-4add-bd44-d4d363788bef', '96b91264-1658-43f9-a9c5-7de1881b2d93', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('e31b3fd2-f506-42be-8af1-07b5d66c8951', '6d63fcdb-aec4-4cf4-8db6-3f0ff93da58c', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('8326c841-38f3-44d1-a2df-f78a011c7129', '6cb1d270-3baf-41bf-99f9-268f3da8ceb3', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('007b41b3-888f-4647-b029-9bace99d47a6', 'a2579621-673f-46ad-b7df-aca4a68cb910', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('c2b5cd9b-3a31-475d-8089-ad04f701a720', 'f6032563-82b8-442c-b1c2-5453a7cd64a0', 'APROBADO', NULL, '2026-08-09', '/uploads/P1-1786301859137-PAGADO_GAS_AGOST0.png', NULL, '2026-08-09', NULL, true, false),
('3223394e-d8fc-4055-a0b3-d74e108422e5', 'c87a4893-2393-4222-8890-46cedffe0f51', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('8e6cb340-8475-42c1-85ec-cb5d74333f33', 'e8fbaf3c-2111-4b07-bd74-d763d3053b9d', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('adfd4ea9-8b03-4aa1-888e-e1b8ca2f2aa3', '680a5078-d137-4ba9-975b-482160b09536', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('97aa506b-fc6e-4ad6-ae82-f994febb5934', '312bb080-fe66-47d0-871b-91c29e16289c', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('1251aaab-1acc-4997-be52-16427cc1fead', '7497c2cd-4cef-430a-9503-e35182089e23', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('cbf4f6d8-82b2-4ec1-9a69-e4cead7cd3a9', '5bb8cb67-64f2-49d9-83ca-69bd25a5a273', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('db54fcfc-0bc8-41ba-b77e-35ce0a518e86', '21d345c6-8f27-4e51-bd26-4539ad928042', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('53ed4e8e-27e9-47b4-a73d-f13897ff3d53', 'e46bd1c1-ed6d-4907-85d8-3a15e9771d2c', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false),
('3dfeba6b-6deb-4452-819e-fe945646cd5d', 'c2b431d3-3057-46d8-b276-b7a5c9560133', 'PENDIENTE', NULL, NULL, NULL, NULL, NULL, NULL, true, false)
on conflict (id) do update set
  detalle_id = excluded.detalle_id, estado = excluded.estado, monto = excluded.monto,
  fecha_pago = excluded.fecha_pago, comprobante_url = excluded.comprobante_url, metodo = excluded.metodo,
  fecha_subida_comprobante = excluded.fecha_subida_comprobante, comentario_admin = excluded.comentario_admin,
  descarga_habilitada = excluded.descarga_habilitada, oculto_para_apto = excluded.oculto_para_apto;

-- RLS: igual criterio que admin_credenciales/apartamento_credenciales —
-- activado y sin policies, solo accesible con la secret key desde el servidor.
alter table apartamentos enable row level security;
alter table periodos enable row level security;
alter table ocupaciones enable row level security;
alter table recibos enable row level security;
alter table detalles enable row level security;
alter table pagos enable row level security;