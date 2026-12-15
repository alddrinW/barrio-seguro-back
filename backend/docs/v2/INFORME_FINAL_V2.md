# Informe final: backend V2 para wireframes web

Fecha: 2026-12-15. Alcance: solo backend (`backend/`). No se tocó frontend ni Figma.

## Verificación

| Comando | Resultado |
|---|---|
| `npx tsc --noEmit` | Sin errores |
| `npm test` (fases 1 a 15, originales) | `¡EXITO TOTAL! TODAS LAS 15 FASES DE PRUEBA DE INTEGRACION SUPERADAS` |
| `npm test` (fases 16 a 24, nuevas) | `SUITE V2 SUPERADA: 267 verificaciones en 9 fases (16 a 24)` |
| `prisma migrate deploy` en base vacía + `migrate diff --exit-code` | Aplicadas las 3 migraciones, diferencia 0 |
| `prisma migrate deploy` sobre la base sembrada existente | Datos conservados, diferencia 0 |

Base usada en las pruebas: PostgreSQL 16 local (el proyecto usa 18; no hay SQL específico de versión).

## Migraciones

El proyecto no tenía carpeta de migraciones (usaba `db push`). Se creó una línea base y dos migraciones:

1. `0_init`: esquema original tal como estaba.
2. `20261215000100_v2_enum_values`: valores nuevos de enum (`SIN_VIGILANCIA`, `EN_REVISION`, `RECHAZADA`). Va separada porque PostgreSQL no permite usar un valor de enum en la misma transacción en que se agrega.
3. `20261215000200_v2_backend`: columnas y tablas nuevas, y migración de datos sin borrar nada: `REGISTRADA → EN_REVISION`, `CANCELADA → FINALIZADA` en viviendas, visibilidad de eventos desde `isPublic` y catálogos por defecto.

Procedimiento en una base que ya existe (creada con `db push`):

```bash
npx prisma migrate resolve --applied 0_init
npx prisma migrate deploy
```

En una base nueva basta `npx prisma migrate deploy`. El seed no carga `.env` por sí mismo: exporta las variables antes (`set -a && . ./.env && set +a && npx tsx prisma/seed.ts`).

## Creado

- Archivos: `POST /uploads`, `GET /uploads/:id`, `GET /uploads/:id/content` (privados, URL firmada HMAC con vencimiento, validación de tipo real del archivo).
- Avisos: `GET /incidents/catalog`, `GET /incidents/mine`, `GET /incidents/:id` con nivel completo o limitado.
- Emergencias: `GET /emergencies` (filtro leídas, contador), `GET /emergencies/:id` (historial, vecinos notificados, segundos para escalar).
- Vivienda vacía: `mine`, listado por rol, detalle por nivel, `PATCH /:id`, `/status`, `/assign`, `/review`, `PUT/DELETE /:id/access`, inspecciones con fecha, ítems, próxima revisión y foto, y notas de aclaración sin editar la inspección original.
- Eventos: listado, `mine`, detalle, asistentes, `PATCH /:id`, `/status`, asistencia con control de cupo atómico.
- Cuenta: `forgot-password`, `reset-password` (token con hash, un solo uso), `PATCH /auth/password`, `PATCH /users/me`, `GET/POST /users/me/family`, `POST /invitations/validate`, `GET /users`.
- Comunidad: grupos (listar, ver, editar), comunicados paginados, encuesta por id y anulación/cierre con motivo, obras (`mine`, `/:id`, `/status`).
- Cuidado: solicitudes de ayuda, contactos de apoyo de personas vulnerables, contactos institucionales con fuente oficial.
- Analítica y administración: `GET /analytics/summary`, exportación CSV agregada, `GET /admin/users`, `PATCH /admin/users/:id/role`, catálogos.
- Autoridades: `GET /authority/incidents`, `POST /authority/incidents/:docket/response`.
- Soporte: límite de intentos persistente en base, auditoría, normalización de teléfonos a +593, invalidación de sesiones por `tokenVersion`, `scripts/generate-swagger.ts` (`npm run swagger:generate`) que genera Swagger desde las rutas y esquemas Zod reales (138 operaciones).

## Contratos que cambiaron (y sus pruebas actualizadas)

- La vivienda vacía nace `EN_REVISION`. La autoridad solo inspecciona si está asignada y la vigilancia está activa. La fase 6 ahora asigna antes de inspeccionar.
- `POST /sectors/:id/transfer-presidency` exige `currentPassword`. La fase 12 la envía.
- `POST /auth/register` ya no acepta rol ni estado desde el body: queda `PENDIENTE_VERIFICACION` y sin rol privilegiado (era una falla de seguridad).
- Los eventos piden descripción de 20 caracteres o más. El detalle ya no incluye la lista de asistentes (está en `/events/:id/attendees`).
- Muchos listados ahora se limitan al sector del token. Pedir otro sector devuelve 403, salvo SUPERADMIN.
- `GET /users/sector/:sectorId` es solo para directiva.
- Responder dos veces una derivación (externa o de autoridad) devuelve 409.
- En obras, `signaturesGoal` del body se ignora y se usa `INFRA_SIGNATURES_GOAL` (30 por defecto).
- Los valores de query validados quedan en `req.validatedQuery`, porque en Express 5 `req.query` no se puede sobrescribir.

## Decisiones por defecto (sección 6, no definitivas)

- Login solo con correo. Sin login con cédula.
- Correo obligatorio.
- Rol colaborador externo: no implementado. `POST /auth/register-collaborator` no existe (404) y asignar ese rol devuelve 400.
- Categorías: Seguridad, Calles y tránsito, Servicios, Convivencia, Emergencia y Otros, en `/incidents/catalog` y en `/admin/catalogs`. Se mapean a los enums existentes.
- Urgencia: BAJA, MEDIA, ALTA y CRITICA.
- Inspecciones: solo autoridad, como hoy.

## Pendiente y por qué

- Correo de recuperación: necesita `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` y `SMTP_FROM`. Sin SMTP el enlace solo se imprime en consola en desarrollo.
- PDF y Excel de analítica, y el expediente de obras, siguen devolviendo una URL provisional. El CSV sí es real.
- Las preferencias de notificación nuevas se guardan, pero el envío de alertas todavía no las aplica.
- Red interbarrial, puntos de interés y paneles no se revisaron a fondo: quedaron como estaban.
- `register-resident` acepta `consentAccepted` opcional por compatibilidad: si viene en `false` responde 400.
- El censo sigue creando cuentas con una contraseña por defecto.

## Variables de entorno nuevas

`APP_PUBLIC_URL`, `FRONTEND_URL`, `UPLOAD_DIR`, `UPLOAD_MAX_IMAGE_MB`, `UPLOAD_MAX_AUDIO_MB`, `UPLOAD_MAX_VIDEO_MB`, `SIGNED_URL_TTL_SECONDS`, `UPLOAD_SIGNING_SECRET`, `PASSWORD_RESET_TTL_MINUTES`, `SMTP_*`, `INFRA_SIGNATURES_GOAL`, `EMERGENCY_ESCALATION_SECONDS`. Todas tienen valor por defecto en `src/config/env.ts`.

Dependencias nuevas: `multer`, `nodemailer` (y sus tipos). Ejecutar `npm install`.
