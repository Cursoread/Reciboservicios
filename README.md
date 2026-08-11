# Recibos del Edificio

Aplicación web para dividir los recibos de servicios públicos (Agua, Luz y Gas)
de un edificio residencial de 4 pisos y 5 apartamentos, prorrateando cada
recibo según la cantidad de personas de cada apartamento.

## El problema del "Piso 12" y cómo quedó resuelto

La fórmula del enunciado es:

```
cuota_apto = (personas_apto / total_personas) * monto_total_recibo
```

Esa fórmula funciona perfecto cuando todos los apartamentos tuvieron el mismo
número de personas durante los 30 días del periodo. El caso que mencionaste
("Piso 12": empezó el día 1 con 12 personas y el día 15 quedaron solo 6") no
encaja ahí, porque un mismo apartamento tuvo DOS cantidades de personas
distintas dentro del mismo mes.

La solución que se implementó es cambiar "personas" por **persona-días**
(personas x número de días que esas personas estuvieron ahí):

```
cuota_apto = (personaDias_apto / total_personaDias) * monto_total_recibo
```

- Un apartamento normal (sin cambios en el mes) tiene un solo "tramo" de 30
  días → `personaDias = personas x 30`, que da exactamente el mismo resultado
  que la fórmula original.
- Un apartamento con cambios (como Piso 12) tiene varios tramos que se suman:
  `12 personas x 14 días + 6 personas x 16 días = 168 + 96 = 264 persona-días`.

Esto está implementado en `src/lib/calculo.js` (con comentarios explicando
cada paso) y probado en `src/lib/calculo.test.js`, que reproduce el ejemplo
exacto del "Piso 12" y verifica que las cuotas siempre sumen el 100% del
recibo. Para correr esa prueba:

```bash
npm run test:calculo
```

En el panel de administrador, sección **Apartamentos**, cada apartamento
tiene su lista de "tramos de ocupación" del mes con un botón para agregar uno
nuevo (fecha desde, fecha hasta, número de personas, nota). Al agregar un
tramo, todos los recibos ya registrados de ese periodo se **recalculan
automáticamente**. En los datos de ejemplo, el Piso 3 ya viene configurado
con ese mismo patrón (4 personas del día 1 al 14, 2 personas del día 15 en
adelante) para que puedas verlo funcionando apenas abras la app.

## Funcionalidades

**Panel administrador** (`/admin`): registrar el monto de cada recibo
(Agua/Luz/Gas) por periodo, ver la cuota calculada de cada apartamento
(incluyendo el costo por persona/mes), editar personas por apartamento y
agregar tramos de ocupación, marcar cada servicio como pagado/pendiente con
un check editable, ver de un vistazo si un apartamento quedó en mora el mes
anterior, navegar el historial por periodo, y exportar el recibo de cada
apartamento como PDF (vista de impresión del navegador).

- **Comprobantes** (`/admin/comprobantes`): historial completo (de todos los
  meses) de los comprobantes subidos por los apartamentos, con opción de
  verlos/descargarlos, dejar un comentario visible para el apartamento, y
  deshabilitar la descarga u ocultarlos por completo.
- **Consumos** (`/admin/consumos`): gráfica y tabla del monto de cada
  servicio mes a mes.
- **Documentos** (`/admin/documentos`): generar certificado de residencia
  (con fecha inicio/fin) y un documento de estado de cuenta que se genera
  automáticamente como "paz y salvo" o "certificado de mora" según si el
  apartamento tiene saldos pendientes en cualquier mes.

**Vista de apartamento** (`/apto`): login con el código del apartamento, ver
la cuota del mes actual (con aviso "Al día"/"Pendiente") y la gráfica de
consumo mes a mes, ver el historial de meses anteriores, y subir un
comprobante de pago (archivo o número de referencia) — queda guardada la
fecha exacta en que lo subió.

**Dashboard**: total recaudado y pendiente del periodo, gráfico de monto por
servicio, y tabla por apartamento con estado "Al día"/pendiente.

La app se actualiza sola cada 10 segundos (sin recargar la página) para que
los cambios del admin y del apartamento se reflejen casi al instante.

Modo claro/oscuro incluido (botón arriba a la derecha), 100% responsive.

## Cómo está armado por dentro

```
app/                     Páginas (Next.js App Router)
  admin/                 Panel administrador (protegido por cookie de sesión)
  apto/                  Vista de apartamento (protegido por cookie de sesión)
src/
  lib/
    calculo.js           La fórmula de prorrateo por persona-días (el corazón del proyecto)
    calculo.test.js      Prueba del caso "Piso 12"
    db.js                Lectura/escritura de data/db.json
    repo.js              Funciones de negocio (crear periodo, registrar recibo, marcar pago, etc.)
    auth.js              Hash de contraseñas y firma de cookies de sesión (sin librerías externas)
    session.js           Helpers para leer la sesión en las páginas protegidas
    actions.js           Server Actions: el "backend" — todo lo que escribe datos vive aquí
    fechas.js / formato.js   Utilidades pequeñas
  components/            Componentes de UI reutilizables (gráfico de barras, botón de imprimir, tema)
scripts/seed.js           Carga los 5 apartamentos y datos de ejemplo
prisma/schema.prisma       Documentación del modelo de datos relacional (ver abajo)
data/db.json               "Base de datos" del proyecto (ver abajo)
```

### Sobre la base de datos

Para que el proyecto funcione de inmediato sin instalar ni configurar nada,
los datos se guardan en un archivo `data/db.json`. El modelo de datos
(tablas y relaciones) es el mismo que se documenta en `prisma/schema.prisma`
— `Apartamento`, `Admin`, `PeriodoFacturacion`, `Ocupacion`, `Recibo`,
`DetalleRecibo`, `Pago` — así que si más adelante quieres pasar a una base de
datos real (MySQL, Postgres o Supabase), el cambio es contenido: solo hay que
reemplazar las funciones de `src/lib/db.js` y `src/lib/repo.js` por
consultas SQL o por Prisma (usando ese mismo `schema.prisma` con
`npx prisma init` / `npx prisma migrate`); las páginas no tienen que
cambiar.

## Autenticación con Supabase

Las contraseñas de admin y apartamentos (login y cambio de contraseña) se
guardan en Supabase — el resto de los datos (periodos, recibos, pagos,
comprobantes) sigue en `data/db.json`, sin cambios.

1. En tu proyecto de Supabase, abre **SQL Editor**, pega el contenido de
   `supabase/schema.sql` y ejecútalo. Crea las tablas `admin_credenciales`
   y `apartamento_credenciales`, y las deja precargadas con los mismos
   valores que ya tenías (`asd123` para admin, `123` para cada apartamento),
   así nadie pierde acceso al cambiar de sistema de guardado.
2. En `.env.local` (ya creado, no se sube a git) deben estar `SUPABASE_URL`
   y `SUPABASE_SECRET_KEY` — los tomas de tu proyecto en **Project Settings
   → API Keys → Secret keys**. La secret key solo se usa en código de
   servidor, nunca llega al navegador.
3. `npm install` (agrega la dependencia `@supabase/supabase-js`).

Con eso, en `/admin/cuenta` el administrador puede cambiar su propia
contraseña, en `/admin/apartamentos` puede restablecer la contraseña de
cualquier apartamento, y cada apartamento puede cambiar la suya en
`/apto/cuenta`.

## Instalación y ejecución local

Requisitos: Node.js 18 o superior.

```bash
npm install
cp .env.example .env
npm run seed      # carga los 5 apartamentos y datos de ejemplo (incluye el caso "Piso 3" / "Piso 12")
npm run dev
```

Abre http://localhost:3000

**Administrador:** usuario `admin`, contraseña `asd123`.

**Apartamentos de ejemplo:** todos con contraseña `123` (se puede cambiar
desde el propio apartamento, o el admin puede restablecerla).

| Código | Apartamento      | Personas | Contraseña |
|--------|------------------|----------|------------|
| P1     | Piso 1           | 4        | 123        |
| P2     | Piso 2           | 3        | 123        |
| P3     | Piso 3           | 4 → 2*   | 123        |
| P4-1   | Piso 4 - Apto 1  | 1        | 123        |
| P4-2   | Piso 4 - Apto 2  | 2        | 123        |

\* Piso 3 trae precargado el ejemplo de cambio de ocupación a mitad de mes.

`npm run seed` se puede correr de nuevo en cualquier momento para reiniciar
los datos desde cero (borra lo que haya en `data/db.json`).

## Despliegue

Esta versión (con `data/db.json` como base de datos) es ideal para correr en
un servidor propio o VPS donde el disco persista entre reinicios:

```bash
npm install
npm run build
npm run seed        # solo la primera vez
npm run start        # sirve la app en el puerto 3000 (usa PM2 o systemd para mantenerla corriendo)
```

Si prefieres una plataforma serverless como Vercel, ten en cuenta que el
sistema de archivos ahí no es persistente entre despliegues, así que antes
de desplegar en Vercel conviene migrar `src/lib/db.js` a una base de datos
real (por ejemplo Postgres de Vercel, Supabase o PlanetScale) usando como
guía el modelo de `prisma/schema.prisma`. Con eso resuelto, el despliegue en
Vercel es el flujo estándar de cualquier proyecto Next.js (conectar el
repositorio y definir las variables de entorno `SESSION_SECRET`,
`ADMIN_USERNAME`, `ADMIN_PASSWORD`).

## Nota sobre este entregable

Este proyecto se generó y se probó la lógica de cálculo (`npm run
test:calculo` y `npm run seed`) directamente con Node.js, sin depender de
paquetes externos, así que esa parte —el corazón del sistema— está
verificada. La compilación completa de Next.js (`npm run build` /
`npm run dev`) debe verificarse en tu computador al instalar las
dependencias con `npm install`, ya que no fue posible descargar paquetes
npm desde el entorno donde se preparó este proyecto.
