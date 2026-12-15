# Mapa pantalla → historia de usuario → endpoint

Une las 88 pantallas del inventario de Figma (`INVENTARIO_88.csv`) con las historias de usuario del backend y con los endpoints reales.

- **Fuente de los endpoints:** el Swagger generado del backend (`backend/src/swagger/swagger.json`, 138 operaciones, API v2.0.0). Los contratos de las HU son de la V1 y pueden estar desfasados: ante una diferencia manda el Swagger. Ver [CONTRATO_API.md](CONTRATO_API.md).
- **Prefijo:** todas las rutas cuelgan de `/api` (por ejemplo `POST /api/auth/login`). Aquí se escriben sin el prefijo.
- **Fuente de las HU:** [`backend/docs/HU/`](../../backend/docs/HU/) y el [backlog](../../backend/docs/backlog.md). Índice completo en [`docs/backend/`](backend/README.md).
- **Estado de la pantalla:** `Hecha` = existe en el repo con datos ficticios; `Pendiente` = solo está en el inventario. Hoy solo MOR-MAP está hecho (9 de 88).

> **Cómo leer la columna "Confianza".** `Alta`: el título de la pantalla y el endpoint coinciden sin ambigüedad. `Media`: el mapeo es una interpretación razonable del título; hay que confirmarlo contra el diseño de Figma. `Sin API`: no existe endpoint o no aplica.

## Leyenda de HU

| HU | Tema |
|---|---|
| HU-001 | Registro de vecinos, verificación de pertenencia, sectores y censo |
| HU-002 | Autenticación, roles, invitaciones y traspaso de presidencia |
| HU-003 | Creación, geolocalización y evidencia de avisos |
| HU-004 | Validación previa, ciclo de vida y moderación de avisos |
| HU-005 | Botón de pánico y alertas de emergencia |
| HU-006 | Red interbarrial |
| HU-007 | Derivación a autoridades y API externa |
| HU-008 | Aviso de ausencia del hogar y vigilancia selectiva |
| HU-009 | Personas vulnerables, contactos oficiales y violencia intrafamiliar |
| HU-010 | Grupos, eventos, comunicados y calendario |
| HU-011 | Votaciones y encuestas (un voto por vecino) |
| HU-012 | Solicitudes de mejoras de infraestructura |
| HU-013 | Moderación, sanciones y auditoría |
| HU-014 | Estadísticas, zonas críticas y exportación |
| — | Sin HU propia (puntos de interés, catálogos, parte de la V2) |

---

## ACC · Acceso y perfil (14 pantallas)

| Pantalla | HU | Endpoints | Confianza | Notas |
|---|---|---|---|---|
| 01 Bienvenida | HU-002 | — | Sin API | Pantalla informativa. |
| 02 Iniciar sesión | HU-002 | `POST /auth/login` | Alta | Devuelve `{ token, user }`. Ver sesión en CONTRATO_API. |
| 04 Crear cuenta | HU-001 | `POST /users/register-resident` | Alta | Pide invitación, datos del hogar y consentimiento. `POST /auth/register` existe pero es el registro simple. Queda `PENDIENTE_VERIFICACION`. |
| 05 Validar morador | HU-001 | `POST /invitations/validate`, `GET /auth/profile` | Media | Puede ser la validación del código o la pantalla de espera de verificación. Confirmar en Figma. |
| 08 Recuperar contraseña | HU-002 | `POST /auth/forgot-password` | Alta | Respuesta genérica (no revela si el correo existe). Límite: 5 intentos cada 15 min. Sin SMTP configurado no llega el correo. |
| 10 Nueva contraseña | HU-002 | `POST /auth/reset-password` | Alta | Token de un solo uso recibido por correo. Límite: 10 cada 15 min. |
| 12 Mi perfil | HU-002 | `GET /auth/profile` | Alta | Muestra `nationalIdMasked`. La respuesta también trae `nationalId` completo: no mostrarlo ni guardarlo (ver SECURITY.md). |
| 13 Editar perfil | HU-001 | `PATCH /users/me` | Alta | Cambiar dirección o sector vuelve la cuenta a verificación. |
| 14 Cambiar contraseña | HU-002 | `PATCH /auth/password` | Alta | Invalida todas las sesiones y devuelve un token nuevo. `PUT /auth/change-password` es un alias antiguo. |
| 26 Mi familia | HU-001 | `GET /users/me/family`, `POST /users/me/family` | Alta | |
| 27 Invitación comunitaria | HU-002 | `POST /invitations/validate` | Media | Respuestas de error: `INVALIDA` (404), `VENCIDA` y `AGOTADA` (409). Límite: 10 cada 15 min. |
| 31 Acceso restringido | — | — | Sin API | Se muestra ante un `403` o un rol sin permiso. |
| 32 Registro de colaborador externo | HU-002 | — | Sin API | **El backend no lo implementó.** `POST /auth/register-collaborator` no existe y asignar ese rol da `400`. |
| 33 Traspaso de presidencia | HU-002 | `POST /sectors/{id}/transfer-presidency` | Alta | Exige `currentPassword`. |

## MOR-MAP · Inicio y mapa del morador (9 pantallas, **Hechas**)

| Pantalla | HU | Endpoints (para la fase 2) | Confianza | Notas |
|---|---|---|---|---|
| 01 Inicio | HU-003, HU-010 | `GET /incidents/mine`, `GET /events`, `GET /community/notices` | Media | Hoy usa datos ficticios. "Actividad reciente" no tiene endpoint único. |
| 02A Lugares | — | `GET /pois/geojson`, `GET /pois/nearby`, `GET /pois` | Alta | Puntos de interés: no tienen HU propia. |
| 02B Incidentes | HU-003 | `GET /incidents/geojson` | Alta | Avisos del sector; los vecinos solo ven los ya validados. |
| 03A Filtros de lugares | — | Parámetros de `GET /pois` | Alta | Tipos: `AREA_VERDE`, `PUNTO_SEGURO`, `NEGOCIO`, `PUNTO_TURISTICO`, `MUNICIPIO`, `INFOCENTRO`. |
| 03B Filtros de incidentes | HU-003 | `GET /incidents/catalog`, parámetros de `GET /incidents/geojson` | Alta | Las categorías del catálogo se mapean a los enums del backend. |
| 04A Ficha de lugar | — | `GET /pois/{id}` | Alta | |
| 04B Ficha de incidente | HU-003 | `GET /incidents/{id}` | Alta | Devuelve `accessLevel: "LIMITADO"` o `"COMPLETO"`. En el nivel limitado la ubicación viene aproximada y sin evidencias ni teléfono. |
| 27A Resultados filtrados | — | — | Sin API | Estado local de la pantalla. |
| 27B Sin resultados | — | — | Sin API | Estado local de la pantalla. |

## MOR-REP · Avisos y alertas del morador (6 pantallas)

| Pantalla | HU | Endpoints | Confianza | Notas |
|---|---|---|---|---|
| 10 Nuevo aviso | HU-003 | `GET /incidents/catalog`, `POST /uploads`, `POST /incidents` | Alta | Subir cada evidencia primero y enviar sus URLs en `evidenceUrls` (máx. 10). El sector sale del token. |
| 14 Mis avisos | HU-003 | `GET /incidents/mine` | Alta | Paginado, con filtros y totales. |
| 15 Seguimiento de aviso | HU-004 | `GET /incidents/{id}` | Alta | La historia viene en `history`. |
| 37 Alertas recibidas | HU-005 | `GET /emergencies`, `POST /emergencies/{id}/confirm-read` | Alta | Filtro de leídas y contador. |
| 38 Detalle de emergencia | HU-005 | `GET /emergencies/{id}` | Alta | Incluye historial y segundos para escalar. |
| 40 Preferencias de notificaciones | HU-005 | `GET /emergencies/preferences`, `PUT /emergencies/preferences` | Alta | **Se guardan pero el envío de alertas aún no las aplica.** |

## MOR-CUID · Cuidado del hogar (6 pantallas)

| Pantalla | HU | Endpoints | Confianza | Notas |
|---|---|---|---|---|
| 19 Cuidar mi hogar | HU-008 | `GET /vacant-houses/mine` | Alta | |
| 20 Registrar ausencia | HU-008 | `POST /vacant-houses` | Alta | La solicitud nace `EN_REVISION`. |
| 21 Solicitar vigilancia | HU-008 | `PATCH /vacant-houses/{id}`, `PUT /vacant-houses/{id}/access` | Media | Puede ser un paso del mismo flujo que la 20. Confirmar en Figma. |
| 22 Seguimiento privado | HU-008 | `GET /vacant-houses/{id}`, `GET /vacant-houses/{id}/inspections`, `POST /vacant-houses/inspections/{inspectionId}/notes` | Alta | El dueño no edita la inspección: agrega una aclaración. |
| 24 Contactos oficiales | HU-009 | `GET /care/useful-contacts`, `GET /care/institutional-contacts`, `GET /care/domestic-violence-directory` | Alta | |
| 49 Ayuda en privado | HU-009 | `POST /care/help-requests`, `GET /care/help-requests` | Alta | Dato muy sensible. Ver PRIVACY.md. |

## MOR-PART · Participación del morador (3 pantallas)

| Pantalla | HU | Endpoints | Confianza | Notas |
|---|---|---|---|---|
| 16 Eventos comunitarios | HU-010 | `GET /events`, `GET /events/mine` | Alta | Paginado. Solo eventos visibles para el usuario. |
| 17 Detalle del evento | HU-010 | `GET /events/{id}`, `POST /events/{id}/attend`, `DELETE /events/{id}/attend` | Alta | Controla cupo. El detalle ya no incluye asistentes. |
| 23 Comunidad | HU-010, HU-011 | `GET /community/groups`, `GET /community/notices`, `GET /community/polls` | Media | Parece una pantalla de acceso a los demás bloques. |

## COMUNIDAD (7 pantallas)

| Pantalla | HU | Endpoints | Confianza | Notas |
|---|---|---|---|---|
| 41 Grupos comunitarios | HU-010 | `GET /community/groups`, `GET /community/groups/{id}` | Alta | |
| 42 Anuncios del barrio | HU-010 | `GET /community/notices` | Alta | Solo comunicados vigentes. |
| 43 Votaciones disponibles | HU-011 | `GET /community/polls`, `GET /community/polls/{id}`, `POST /community/polls/{id}/vote` | Alta | El detalle indica si ya votaste. Un voto por vecino. |
| 45 Resultados de votaciones | HU-011 | `GET /community/polls/{id}/results` | Alta | Resultados agregados, sin quién votó qué. |
| 46 Crear solicitud de obra | HU-012 | `POST /community/infrastructure` | Alta | La meta de firmas la fija el servidor (por defecto 30). |
| 47 Detalle y apoyo | HU-012 | `GET /community/infrastructure/{id}`, `POST /community/infrastructure/{id}/endorse` | Alta | Los nombres de firmantes solo los ve la directiva. |
| SOL Mis solicitudes | HU-012 | `GET /community/infrastructure/mine` | Alta | |

## ADM-SEG · Seguridad y moderación (16 pantallas)

| Pantalla | HU | Endpoints | Confianza | Notas |
|---|---|---|---|---|
| 01 Resumen de la directiva | HU-014 | `GET /dashboard/sector`, `GET /admin/moderation-dashboard` | Media | |
| 02 Gestión de avisos | HU-004 | `GET /incidents` | Alta | Directiva y autoridades. |
| 03 Detalle y estado del aviso | HU-004 | `GET /incidents/{id}`, `PATCH /incidents/{id}/status`, `POST /incidents/{id}/updates` | Alta | |
| 04 Validación de moradores | HU-001 | `GET /users/pending-verifications` | Alta | |
| 05 Revisar pertenencia | HU-001 | `PATCH /users/{id}/verify` | Alta | Aprobar o rechazar. |
| 14 Gestión de usuarios | HU-001, HU-013 | `GET /users`, `GET /admin/users` | Alta | `/admin/users` es solo superadmin (todos los sectores). |
| 15 Roles y permisos | HU-002 | `PATCH /users/{id}/role`, `PATCH /admin/users/{id}/role` | Alta | El segundo es solo superadmin y pide motivo. |
| 32 Editar usuario y acceso | HU-002, HU-013 | `PATCH /users/{id}/role`, `PATCH /users/{id}/verify` | Media | "Acceso" puede incluir suspensión. Confirmar en Figma. |
| 33 Reportes por validar | HU-004 | `GET /incidents/pending-validation`, `PATCH /incidents/{id}/validate` | Alta | |
| 35 Reglas de validación | HU-004 | — | Sin API | **No encontré endpoint para configurar la validación previa.** Hoy el flujo existe (`isValidated`) pero no hay una regla editable por API. Confirmar con backend. |
| 36 Emergencias activas | HU-005 | `GET /emergencies/active`, `GET /emergencies` | Alta | |
| 37 Detalle de emergencia | HU-005 | `GET /emergencies/{id}` | Alta | |
| 39 Expediente institucional | HU-007 | `POST /incidents/{id}/derivations`, `GET /incidents/{id}/derivations` | Alta | |
| 40 Centro de moderación | HU-013 | `GET /admin/moderation-dashboard` | Alta | |
| 53 Aplicar sanción | HU-013 | `POST /admin/users/{id}/sanctions` | Alta | |
| 54 Historial de sanciones | HU-013 | `GET /admin/audit-logs`, `DELETE /admin/users/{id}/sanctions/{sanctionId}` | Media | **No hay endpoint para listar sanciones.** El historial saldría de la bitácora o del panel de moderación. Confirmar con backend. |

## ADM-CUID · Cuidado y apoyo (7 pantallas)

| Pantalla | HU | Endpoints | Confianza | Notas |
|---|---|---|---|---|
| 08 Contactos institucionales | HU-009 | `GET /care/institutional-contacts`, `POST /care/institutional-contacts` | Alta | |
| 09 Editar contacto | HU-009 | `PATCH /care/institutional-contacts/{id}` | Alta | Sirve también para publicar. |
| 20 Solicitudes de vigilancia | HU-008 | `GET /vacant-houses` | Alta | Lista según rol y sector. |
| 21 Asignar y revisar vigilancia | HU-008 | `PATCH /vacant-houses/{id}/assign`, `/review`, `/status` | Alta | |
| 22 Registrar inspección | HU-008 | `POST /vacant-houses/{id}/inspections` | Alta | Solo autoridad asignada y vigilancia activa. |
| 55 Registro reservado de apoyo | HU-009 | `GET /care/vulnerable-persons`, `POST /care/vulnerable-persons`, `GET /care/vulnerable-persons/{id}` | Alta | Dato muy sensible. Ver PRIVACY.md. |
| 56 Red de apoyo autorizada | HU-009 | `POST /care/vulnerable-persons/{id}/contacts`, `PATCH .../contacts/{contactId}`, `DELETE .../contacts/{contactId}`, `GET /care/help-requests`, `PATCH /care/help-requests/{id}` | Media | |

## ADM-TERR · Territorio (6 pantallas)

> **Vista previa (fase 1):** las 16 referencias (6 pantallas y 10 modales o estados) están implementadas con datos ficticios en `/dev/adm-terr`. Detalle en [cambios/adm-terr](cambios/adm-terr/00-adm-terr.md). 11A es solo visual por el hallazgo B5.

| Pantalla | HU | Endpoints | Confianza | Notas |
|---|---|---|---|---|
| 06 Puntos públicos | — | `GET /pois`, `POST /pois`, `PATCH /pois/{id}/verify` | Alta | |
| 07 Editar punto público | — | `PUT /pois/{id}`, `DELETE /pois/{id}` | Alta | |
| 11 Censo familiar | HU-001 | `POST /users/census`, `GET /users/census/summary/{sectorId}` | Alta | **El censo crea cuentas con contraseña por defecto** (riesgo ya conocido). |
| 12 Ficha familiar y residentes | HU-001 | `GET /users/sector/{sectorId}`, `GET /users` | Media | |
| 13 Sectores y capacidad | HU-001 | `GET /sectors`, `POST /sectors`, `GET /sectors/{id}`, `PUT /sectors/{id}`, `GET /sectors/{id}/stats` | Alta | |
| 31 Catálogos administrativos | — | `GET /admin/catalogs`, `POST /admin/catalogs`, `PATCH /admin/catalogs/{id}` | Alta | Nacido en la V2. |

## ADM-INT · Red interbarrial (3 pantallas)

> **Vista previa (fase 1):** las 15 referencias (3 pantallas y 12 modales o estados) están implementadas con datos ficticios en `/dev/adm-int`. Detalle en [cambios/adm-int](cambios/adm-int/00-adm-int.md). No existe endpoint para listar vínculos activos. 45 y 46 aún no tienen entrada en el menú.

| Pantalla | HU | Endpoints | Confianza | Notas |
|---|---|---|---|---|
| 41 Barrios vinculados | HU-006 | `POST /interbarrial/links/request`, `GET /interbarrial/links/pending`, `PATCH /interbarrial/links/{id}/accept`, `PATCH .../reject` | Alta | |
| 45 Mensajes entre presidencias | HU-006 | `POST /interbarrial/messages`, `GET /interbarrial/messages/{linkId}`, `POST /interbarrial/broadcast` | Alta | |
| 46 Estadísticas interbarriales | HU-006 | `GET /interbarrial/stats/consolidated` | Alta | |

## ADM-PART · Participación administrativa (8 pantallas)

| Pantalla | HU | Endpoints | Confianza | Notas |
|---|---|---|---|---|
| 16 Eventos comunitarios | HU-010 | `GET /events` | Alta | |
| 17 Crear evento | HU-010 | `POST /events` | Alta | Descripción mínima de 20 caracteres. |
| 19 Administrar evento | HU-010 | `PATCH /events/{id}`, `PATCH /events/{id}/status`, `GET /events/{id}/attendees` | Alta | |
| GR Gestión de grupos | HU-010 | `POST /community/groups`, `PATCH /community/groups/{id}` | Alta | |
| INF Expediente de infraestructura | HU-012 | `GET /community/infrastructure/{id}`, `POST /community/infrastructure/{id}/generate-dossier`, `PATCH /community/infrastructure/{id}/status` | Alta | **`generate-dossier` devuelve una URL provisional**, no un archivo real. |
| INF Solicitudes de infraestructura | HU-012 | `GET /community/infrastructure` | Alta | |
| VOT Crear votación | HU-011 | `POST /community/polls` | Alta | |
| VOT Resultados de votación | HU-011 | `GET /community/polls/{id}/results`, `PATCH /community/polls/{id}/status` | Alta | Cerrar o anular exige motivo. |

> En el inventario hay dos filas `INF` y dos `VOT` en ADM-PART. Aquí se distinguen por su título.

## ADM-DAT · Datos y operación (3 pantallas)

> **Vista previa (fase 1):** las 4 referencias (3 pantallas y el modal 10A) están implementadas con datos ficticios en `/dev/adm-dat`. Detalle en [cambios/adm-dat](cambios/adm-dat/00-adm-dat.md). La exportación es una simulación sin archivo.

| Pantalla | HU | Endpoints | Confianza | Notas |
|---|---|---|---|---|
| 10 Estadísticas | HU-014 | `GET /analytics/summary`, `GET /analytics/hotspots`, `POST /analytics/reports/export` | Alta | **PDF y Excel devuelven una URL provisional.** Solo el CSV es real. |
| 23 Resumen de Superadmin | HU-014 | `GET /dashboard/global` | Alta | |
| 24 Centro operativo policial | HU-007 | `GET /authority/incidents`, `POST /authority/incidents/{docket}/response` | Alta | Responder dos veces el mismo caso da `409`. |

---

## Piezas que no son una pantalla del inventario

| Pieza | Dónde vive | Endpoints | Notas |
|---|---|---|---|
| Botón y diálogo de emergencia | `src/app/layouts/EmergencyDialog.jsx` | `POST /emergencies/panic-trigger` | Hoy es ficticio. Debe mostrar el resultado solo cuando el servidor lo confirme, y recordar al usuario llamar al **911**. Ver SECURITY.md. |
| Subida de evidencias | Componente por crear | `POST /uploads`, `GET /uploads/{id}` | Formatos y tamaños en CONTRATO_API.md. |
| Menú por rol | `src/app/navigation/*.js` | `GET /auth/profile` (rol) | Hoy usa un selector de demostración. En la fase 2 el rol sale del perfil. |

## Resumen de huecos

| Tipo | Detalle |
|---|---|
| **Pantalla sin backend** | ACC 32 (colaborador externo: no implementado). |
| **Pantalla sin endpoint claro** | ADM-SEG 35 (reglas de validación), ADM-SEG 54 (listar sanciones). |
| **Endpoint provisional** | Exportar PDF/Excel (ADM-DAT 10) y generar expediente (ADM-PART INF). |
| **Funcionalidad guardada pero sin efecto** | Preferencias de notificación (MOR-REP 40). |
| **Dependencia externa** | Recuperar contraseña (ACC 08) necesita `SMTP_*` configurado. |
| **Interpretación a confirmar** | Todas las filas con confianza `Media`: confirmar contra el diseño de Figma antes de programar. |

## Cómo mantener este documento

1. Cuando cambie el backend, correr `npm run swagger:generate` en `backend/` y revisar las rutas.
2. Al terminar una pantalla, cambiar su estado en este archivo y enlazar su documento de `docs/cambios/<modulo>/`.
3. Si una fila `Media` se confirma con Figma, subirla a `Alta`.
