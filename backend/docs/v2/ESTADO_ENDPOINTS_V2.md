# Estado de endpoints para wireframes web V2 (revisión contra el código)

Revisión hecha leyendo `prisma/schema.prisma`, `src/modules/**` y `test/backend.integration.test.ts` (15 fases, en verde antes de tocar nada).

Leyenda: **Existe** = cumple y se deja igual · **Incompleto** = existe pero no cumple el contrato pedido · **Falta** = no existe.

## Prioridad 1

| Endpoint | Estado | Hallazgo en el código | Cambios de schema |
|---|---|---|---|
| GET /api/incidents/mine | Falta | — | — |
| GET /api/incidents/:id | Incompleto | Existe, pero cualquier usuario autenticado ve cualquier aviso de cualquier sector, con ubicación exacta, evidencias y teléfono del autor | — |
| POST /api/uploads | Falta | No hay subida de archivos; `evidenceUrls` acepta cualquier URL | Tabla `uploaded_files` |
| GET /api/emergencies | Falta | Solo existe `/active`, que acepta cualquier `sectorId` por query | Tabla `emergency_recipients` (vecinos notificados) |
| GET /api/emergencies/:id | Falta | Los vecinos notificados se calculan pero no se guardan; no hay historial | Tabla `emergency_status_logs` |
| GET /api/vacant-houses/mine | Falta | — | — |
| GET /api/vacant-houses/:id | Incompleto | Existe; DIRECTIVA/PRESIDENTE/autoridad de cualquier rol ven todas las del sector, no hay "solo asignadas" | Campos de asignación |
| GET /api/vacant-houses | Incompleto | Existe; sin paginación; autoridad ve todo el sector | — |
| PATCH /api/vacant-houses/:id/assign | Falta | — | `assignedToId, watchFrom, watchUntil, watchFrequency, priority, assignmentNote, assignedAt, assignedById` |
| PATCH /api/vacant-houses/:id/review | Falta | — | `reviewDecision, reviewReason, reviewedAt, reviewedById` |
| PUT/DELETE /api/vacant-houses/:id/access | Falta | — | Tabla `vacant_house_access` |
| POST /api/vacant-houses/inspections/:inspectionId/notes | Falta | — | Tabla `vacant_house_inspection_notes` |
| GET /api/events | Incompleto | Existe; sin paginación; muestra eventos privados de otros sectores | `capacity, organizerName, visibility` |
| GET /api/events/:id | Incompleto | Existe; expone la lista de asistentes a cualquiera | — |
| GET /api/events/mine | Falta | — | — |
| POST /api/events | Incompleto | Existe; `sectorId` sale del body; descripción mín. 10 (pide 20); fin puede ser igual al inicio; sin cupo | (ver arriba) |
| PATCH /api/events/:id | Falta | — | — |
| PATCH /api/events/:id/status | Incompleto | Existe; no comprueba sector ni organizador; sin auditoría | — |
| POST/DELETE /api/events/:id/attend | Incompleto | Existe; no controla cupo, estado ni visibilidad | — |
| GET /api/events/:id/attendees | Falta | — | — |
| POST /api/auth/forgot-password | Falta | — | Tabla `password_reset_tokens` (hash) + `rate_limit_hits` |
| POST /api/auth/reset-password | Falta | — | — |
| PATCH /api/auth/password | Incompleto | Existe como `PUT /change-password`, pero no invalida sesiones | `users.tokenVersion, passwordChangedAt` |
| PATCH /api/users/me | Falta | — | Campos de hogar en `users` |
| GET/POST /api/users/me/family | Falta | — | Tabla `household_members` |
| POST /api/invitations/validate | Falta | Además, el registro no controlaba `maxUses` de la invitación | — |
| GET /api/users?status=&sectorId= | Falta | Solo existe `/users/sector/:sectorId` sin control de sector | — |

## Prioridad 2

| Endpoint | Estado | Hallazgo | Cambios de schema |
|---|---|---|---|
| GET /api/community/groups | Incompleto | Existe; acepta `sectorId` de otro barrio; sin paginación | — |
| GET /api/community/groups/:id, PATCH | Falta | — | — |
| GET /api/community/notices | Incompleto | Existe; acepta otro `sectorId`; muestra vencidos; sin paginación | — |
| GET /api/community/polls | Incompleto | Existe; acepta otro `sectorId`; sin paginación ni "ya voté" | — |
| GET /api/community/polls/:id | Falta | — | — |
| GET /api/community/polls/:id/results | Incompleto | Existe y es agregado, pero sin control de sector | — |
| PATCH /api/community/polls/:id/status | Falta | — | `statusReason, statusChangedAt, statusChangedById` |
| GET /api/community/infrastructure | Incompleto | Existe; expone nombres de quienes firmaron; acepta otro sector | — |
| GET .../infrastructure/mine, /:id | Falta | — | — |
| PATCH .../infrastructure/:id/status | Falta | — | `referenceUrl, municipalReference, presentedAt, attendedAt, statusNote` |
| POST/GET/PATCH /api/care/help-requests | Falta | — | Tabla `help_requests` |
| POST/PATCH/DELETE contactos de persona vulnerable | Falta | Además: listado y alta aceptaban `sectorId` ajeno | `accessScope, expiresAt, status, approvedById, approvedAt, createdById` en `vulnerable_support_contacts` |
| GET/POST/PATCH /api/care/institutional-contacts | Falta | — | Tabla `institutional_contacts` |

## Prioridad 3

| Endpoint | Estado | Hallazgo | Cambios de schema |
|---|---|---|---|
| GET /api/analytics/summary | Falta | — | — |
| GET /api/admin/users, PATCH /:id/role | Falta | Existe `PATCH /users/:id/role` sin control de sector y permite a un presidente asignar SUPERADMIN | — |
| GET/POST/PATCH /api/admin/catalogs | Falta | — | Tabla `catalog_items` (con categorías y urgencias por defecto) |
| GET /api/authority/incidents, POST .../:docket/response | Falta | La API externa no valida el body | `incident_derivations.assignedAuthorityId` |
| POST /api/auth/register-collaborator | No se implementa | Sección 6: rol sin definir | — |

## Sección 5 (ajustes)

| Endpoint | Estado | Hallazgo |
|---|---|---|
| POST /api/users/register-resident | Incompleto | Sin datos de hogar ni consentimiento; código de familia `FAM-<4 últimos de cédula>` choca entre vecinos; teléfono sin normalizar |
| GET /api/auth/profile | Incompleto | Sin cédula enmascarada, hogar ni integrantes |
| POST /api/incidents | Incompleto | `sectorId` sale del body; no hay endpoint de catálogo (lat/long ya eran obligatorias) |
| POST /api/vacant-houses | Incompleto | Sin nombre, teléfonos de confianza ni personas con acceso; nace `REGISTRADA` |
| POST /api/vacant-houses/:id/inspections | Incompleto | Sin fecha de visita, ítems revisados, próxima revisión ni foto; activa la vigilancia sola |
| POST /api/sectors/:id/transfer-presidency | Incompleto | Un presidente de otro barrio podía traspasar; no pide contraseña |
| POST /api/community/infrastructure | Incompleto | Título sin máximo; meta de firmas la elige el usuario |
| POST /api/analytics/reports/export | Incompleto | Sin CSV; devuelve una URL de descarga que no existe; acepta otro sector |
| PUT /api/emergencies/preferences | Incompleto | Sin avisos propios/barrio/barrios conectados/urgencia mínima |
