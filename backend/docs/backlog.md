# Backlog Maestro del Proyecto - Barrio Seguro (Backend)
## Sistema de Reportes Interbarrial y Gestión Comunitaria

Este documento constituye la fuente única de verdad para la planificación, trazabilidad, control de cobertura de requerimientos y avance de ingeniería del backend de **Barrio Seguro**, alineado al 100% con la especificación de **Requisitos V1**.

---

## 1. Tabla Maestra de Historias de Usuario (HUs)

| Código | Título de la Historia de Usuario | Módulo del Dominio | Requisitos Vinculados | Prioridad | Endpoints Principales | Estado |
|---|---|---|---|---|---|---|
| **HU-001** | Registro de Vecinos, Verificación de Pertenencia y Gestión Territorial | Módulo 1: Registro y Verificación | RF-01, RF-02, RF-04, RF-06 | Alta | `POST /api/users/register-resident`, `GET /api/users/pending-verifications`, `PATCH /api/users/:id/verify`, `GET /api/sectors/:id/stats` | **Aprobada y Especificada** |
| **HU-002** | Autenticación, Gobernanza de Roles, Invitaciones y Traspaso de Presidencia | Módulo 1: Registro y Verificación | RF-03, RF-05, RF-06, RF-07 | Alta | `POST /api/auth/login`, `GET /api/auth/profile`, `POST /api/sectors/:id/transfer-presidency`, `POST /api/sectors/:id/invitations` | **Aprobada y Especificada** |
| **HU-003** | Creación, Tipificación y Geolocalización de Reportes con Evidencia Multimedia | Módulo 2: Reportes de Incidentes | RF-08, RF-09, RF-10, RF-11, RF-14 | Alta | `POST /api/incidents`, `GET /api/incidents`, `GET /api/incidents/geojson`, `GET /api/incidents/:id` | **Aprobada y Especificada** |
| **HU-004** | Validación Previa por Directiva, Ciclo de Vida y Moderación de Reportes | Módulo 2: Reportes de Incidentes | RF-12, RF-13, RF-17 | Alta | `GET /api/incidents/pending-validation`, `PATCH /api/incidents/:id/validate`, `PATCH /api/incidents/:id/status`, `GET /api/incidents/:id/updates` | **Aprobada y Especificada** |
| **HU-005** | Botón de Pánico, Alertas de Emergencia y Notificaciones Multicanal | Módulo 3: Alertas y Notificaciones | RF-18, RF-19, RF-20, RF-21, RF-22 | Alta | `POST /api/emergencies/panic-trigger`, `POST /api/emergencies/:id/confirm-read`, `GET /api/emergencies/active`, `PUT /api/users/notification-preferences` | **Aprobada y Especificada** |
| **HU-006** | Red Interbarrial, Vinculación Bilateral y Difusión de Alertas Compartidas | Módulo 4: Red Interbarrial | RF-23, RF-24, RF-25, RF-26, RF-27 | Alta | `POST /api/interbarrial/links/request`, `PATCH /api/interbarrial/links/:id/accept`, `POST /api/interbarrial/broadcast`, `POST /api/interbarrial/messages` | **Aprobada y Especificada** |
| **HU-007** | Derivación Institucional a Autoridades y API de Integración Externa | Módulo 2 & Módulo 7: Incidentes y Admin | RF-15, RF-42 | Alta | `POST /api/incidents/:id/derivations`, `GET /api/v1/external/incidents`, `POST /api/v1/external/incidents/:docket/response` | **Aprobada y Especificada** |
| **HU-008** | Prevención Comunitaria: Aviso Reservado de Ausencia del Hogar y Vigilancia Selectiva | Módulo 5: Prevención y Cuidado | RF-28 | Media | `POST /api/vacant-houses`, `GET /api/vacant-houses`, `POST /api/vacant-houses/:id/inspections`, `PATCH /api/vacant-houses/:id/finalize` | **Aprobada y Especificada** |
| **HU-009** | Registro Confidencial de Personas Vulnerables, Red de Apoyo y Violencia Intrafamiliar | Módulo 5: Prevención y Cuidado | RF-29, RF-30, RF-31, RF-32 | Alta | `POST /api/care/vulnerable-persons`, `GET /api/care/vulnerable-persons`, `GET /api/care/domestic-violence-directory`, `GET /api/care/useful-contacts` | **Aprobada y Especificada** |
| **HU-010** | Grupos Comunitarios, Convocatorias a Reuniones y Calendario Barrial | Módulo 6: Comunidad y Participación | RF-33, RF-34, RF-36 | Alta | `POST /api/community/groups`, `POST /api/events`, `POST /api/events/:id/attend`, `POST /api/community/notices` | **Aprobada y Especificada** |
| **HU-011** | Votaciones y Encuestas Comunitarias con Regla Estricta de Un Voto por Vecino | Módulo 6: Comunidad y Participación | RF-35 | Media | `POST /api/community/polls`, `POST /api/community/polls/:id/vote`, `GET /api/community/polls/:id/results` | **Aprobada y Especificada** |
| **HU-012** | Solicitudes Ciudadanas de Mejoras de Infraestructura y Respaldo Vecinal | Módulo 6: Comunidad y Participación | RF-37 | Media | `POST /api/infrastructure/requests`, `POST /api/infrastructure/requests/:id/endorse`, `POST /api/infrastructure/requests/:id/generate-dossier` | **Aprobada y Especificada** |
| **HU-013** | Moderación Directiva, Régimen Sancionatorio de Usuarios y Bitácora de Auditoría | Módulo 7: Administración y Moderación | RF-38, RF-40, RF-41 | Alta | `GET /api/admin/moderation-dashboard`, `POST /api/admin/users/:id/sanctions`, `GET /api/admin/audit-logs` | **Aprobada y Especificada** |
| **HU-014** | Inteligencia Territorial, Identificación de Zonas Críticas y Estadísticas Exportables | Módulo 2 & Módulo 7: Análisis y Métricas | RF-16, RF-26, RF-39 | Media | `GET /api/analytics/hotspots`, `POST /api/analytics/reports/export`, `GET /api/dashboard/sector/:id` | **Aprobada y Especificada** |

---

## 2. Matriz de Trazabilidad de los 42 Requerimientos Funcionales (RF-01 a RF-42)

| ID | Requerimiento Funcional | Módulo | Prioridad | Fase | HU Asignada | Estado Técnico |
|---|---|---|---|---|---|---|
| **RF-01** | Registro de vecinos con nombre, contacto y sector/manzana | 1. Registro y Acceso | Alta | Fase 1 | **HU-001** | Cobertura en API y BD |
| **RF-02** | Verificación de pertenencia al barrio por presidente/directiva | 1. Registro y Acceso | Alta | Fase 1 | **HU-001** | Cobertura en API y BD |
| **RF-03** | Gestión de roles y permisos jerárquicos (RBAC) | 1. Registro y Acceso | Alta | Fase 1 | **HU-002** | Cobertura en API y BD |
| **RF-04** | Creación y administración de barrios y sectores | 1. Registro y Acceso | Media | Fase 2 | **HU-001** | Cobertura en API y BD |
| **RF-05** | Traspaso de presidencia conservando historial institucional | 1. Registro y Acceso | Media | Fase 2 | **HU-002** | Cobertura en API y BD |
| **RF-06** | Invitación de miembros mediante enlace o código QR/alfanumérico | 1. Registro y Acceso | Media | Fase 2 | **HU-001, HU-002** | Cobertura en API y BD |
| **RF-07** | Registro de colaboradores externos con acceso restringido | 1. Registro y Acceso | Baja | Fase 3 | **HU-002** | Cobertura en API y BD |
| **RF-08** | Creación de reporte con tipo, descripción, ubicación y fecha/hora | 2. Incidentes | Alta | Fase 1 | **HU-003** | Cobertura en API y BD |
| **RF-09** | Soporte de evidencia multimedia (fotos, audio, video) | 2. Incidentes | Media | Fase 2 | **HU-003** | Cobertura en API y BD |
| **RF-10** | Nivel de urgencia (informativo, importante, emergencia) | 2. Incidentes | Alta | Fase 1 | **HU-003** | Cobertura en API y BD |
| **RF-11** | Envío de reportes sensibles de forma anónima a la directiva | 2. Incidentes | Media | Fase 2 | **HU-003** | Cobertura en API y BD |
| **RF-12** | Estados del reporte (recibido, en revisión, derivado, atendido, cerrado) | 2. Incidentes | Alta | Fase 1 | **HU-004** | Cobertura en API y BD |
| **RF-13** | Comentarios y actualizaciones de seguimiento por usuarios autorizados | 2. Incidentes | Media | Fase 2 | **HU-004** | Cobertura en API y BD |
| **RF-14** | Visualización en mapa OpenStreetMap y lista con filtros | 2. Incidentes | Alta | Fase 1 | **HU-003** | Cobertura en API y BD |
| **RF-15** | Derivación de reporte a autoridad oficial con registro formal | 2. Incidentes | Alta | Fase 1 | **HU-007** | Cobertura en API y BD |
| **RF-16** | Identificación de zonas y horarios críticos a partir de reportes repetidos | 2. Incidentes | Media | Fase 3 | **HU-014** | Cobertura en API y BD |
| **RF-17** | Validación previa de reportes por directiva (configurable) | 2. Incidentes | Alta | Fase 1 | **HU-004** | Cobertura en API y BD |
| **RF-18** | Envío de notificaciones multicanal (Push, Correo, SMS) | 3. Alertas | Alta | Fase 1 | **HU-005** | Cobertura en API y BD |
| **RF-19** | Botón de alerta de emergencia con aviso inmediato a vecinos cercanos | 3. Alertas | Alta | Fase 1 | **HU-005** | Cobertura en API y BD |
| **RF-20** | Segmentación de alertas por barrio, sector o grupo | 3. Alertas | Alta | Fase 1 | **HU-005** | Cobertura en API y BD |
| **RF-21** | Confirmación de lectura de alertas y protocolo de escalamiento | 3. Alertas | Media | Fase 2 | **HU-005** | Cobertura en API y BD |
| **RF-22** | Configuración personal de tipos y canales de alertas por usuario | 3. Alertas | Media | Fase 2 | **HU-005** | Cobertura en API y BD |
| **RF-23** | Vinculación bilateral entre dos barrios con aceptación mutua | 4. Red Interbarrial | Alta | Fase 2 | **HU-006** | Cobertura en API y BD |
| **RF-24** | Compartición de reporte o alerta con barrios vinculados | 4. Red Interbarrial | Alta | Fase 2 | **HU-006** | Cobertura en API y BD |
| **RF-25** | Configuración de visibilidad (solo barrio, vinculados, solo autoridades) | 4. Red Interbarrial | Alta | Fase 2 | **HU-006** | Cobertura en API y BD |
| **RF-26** | Vista consolidada interbarrial con estadísticas para líderes | 4. Red Interbarrial | Media | Fase 2 | **HU-006, HU-014** | Cobertura en API y BD |
| **RF-27** | Canal de comunicación seguro entre presidentes vinculados | 4. Red Interbarrial | Media | Fase 2 | **HU-006** | Cobertura en API y BD |
| **RF-28** | Aviso de ausencia de hogar con vigilancia y visibilidad selectiva | 5. Prevención y Cuidado | Media | Fase 3 | **HU-008** | Cobertura en API y BD |
| **RF-29** | Registro confidencial con consentimiento de personas vulnerables | 5. Prevención y Cuidado | Media | Fase 3 | **HU-009** | Cobertura en API y BD |
| **RF-30** | Vinculación de persona vulnerable con red de apoyo vecinal | 5. Prevención y Cuidado | Media | Fase 3 | **HU-009** | Cobertura en API y BD |
| **RF-31** | Directorio reservado y rutas de auxilio en violencia intrafamiliar | 5. Prevención y Cuidado | Media | Fase 3 | **HU-009** | Cobertura en API y BD |
| **RF-32** | Directorio público de contactos de utilidad y emergencias | 5. Prevención y Cuidado | Alta | Fase 1 | **HU-009** | Cobertura en API y BD |
| **RF-33** | Creación de grupos por tema o comité de trabajo | 6. Comunidad | Media | Fase 2 | **HU-010** | Cobertura en API y BD |
| **RF-34** | Convocatoria a asambleas con calendario y confirmación de asistencia | 6. Comunidad | Alta | Fase 1 | **HU-010** | Cobertura en API y BD |
| **RF-35** | Votaciones y encuestas comunitarias (1 voto por vecino verificado) | 6. Comunidad | Media | Fase 2 | **HU-011** | Cobertura en API y BD |
| **RF-36** | Tablero oficial de anuncios comunitarios | 6. Comunidad | Media | Fase 2 | **HU-010** | Cobertura en API y BD |
| **RF-37** | Solicitud de mejoras de infraestructura y pliego con firmas vecinales | 6. Comunidad | Media | Fase 2 | **HU-012** | Cobertura en API y BD |
| **RF-38** | Consola de presidencia para moderación de reportes y usuarios | 7. Administración | Alta | Fase 1 | **HU-013** | Cobertura en API y BD |
| **RF-39** | Estadísticas e informes consolidados exportables a PDF y Excel | 7. Administración | Media | Fase 2 | **HU-014** | Cobertura en API y BD |
| **RF-40** | Bitácora inmutable de auditoría para acciones sensibles | 7. Administración | Media | Fase 3 | **HU-013** | Cobertura en API y BD |
| **RF-41** | Régimen sancionatorio gradual de usuarios (advertir, suspender, bloquear) | 7. Administración | Media | Fase 2 | **HU-013** | Cobertura en API y BD |
| **RF-42** | API de integración externa para autoridades y sistemas municipales | 7. Administración | Baja | Fase 3 | **HU-007** | Cobertura en API y BD |

---

## 3. Matriz de Cobertura de Reglas de Negocio (RN-01 a RN-12)

| Regla de Negocio | Descripción de la Restricción | Mecanismo de Control en Backend | HU Garante |
|---|---|---|---|
| **RN-01** | Solo vecinos verificados publican reportes visibles en el barrio | Middleware `auth.middleware.ts` + Guard `verificationStatus == 'VERIFICADO'` | **HU-001, HU-003** |
| **RN-02** | Emergencias se difunden de inmediato; reportes ordinarios admiten validación previa | Lógica de bifurcación en `incidents.service.ts` según `urgency == 'EMERGENCIA'` | **HU-004, HU-005** |
| **RN-03** | Reportes describen hechos objetivos sin acusaciones ni fotos difamatorias | Sanitización de payload y validador de expresiones regulares en Zod | **HU-003, HU-004** |
| **RN-04** | Confidencialidad absoluta de personas vulnerables y violencia intrafamiliar | Segregación de rutas en `/api/care` restringidas a rol `PRESIDENTE` y `DIRECTIVA` | **HU-009** |
| **RN-05** | Vínculo bilateral formal entre presidentes para compartir alertas | Verificación de registro `BarrioLink` con `status == 'ACEPTADO'` previo a broadcast | **HU-006** |
| **RN-06** | Principio democrático de exactamente 1 voto por vecino verificado | Restricción relacional de base de datos `@@unique([pollId, userId])` | **HU-011** |
| **RN-07** | Unicidad del Presidente titular con preservación histórica del barrio | Registro transaccional en `PresidencyTransferHistory` sin alterar IDs barriales | **HU-002** |
| **RN-08** | Aviso de ausencia visible solo para contactos elegidos y policías | Filtro en consulta Prisma mediante relación `trustedNeighbors` y rol policial | **HU-008** |
| **RN-09** | Régimen sancionatorio gradual por emisión de falsas alarmas | Incremento de `warningCount` con disparador de suspensión a los 2 avisos | **HU-013** |
| **RN-10** | El sistema no reemplaza a cuerpos de socorro (911 / Policía) | Advertencia formal obligatoria embebida en respuestas de emergencias | **HU-005, HU-007** |
| **RN-11** | Consentimiento informado obligatorio para registrar personas vulnerables | Campo booleano obligatorio `hasInformedConsent: true` validado por Zod | **HU-009** |
| **RN-12** | Los reportes no se eliminan físicamente; se archivan | Interceptor de eliminación que conmuta a estado `CERRADO` y audita la acción | **HU-004, HU-013** |

---

## 4. Estado de Fases de Implementación del Backend

### Fase 1: Núcleo Barrial Operativo (MVP Monobarrial)
- [x] Arquitectura en capas limpia: Express + TypeScript + Prisma + PostgreSQL 18.
- [x] Esquema de base de datos relacional y migraciones aplicadas.
- [x] Seeder con datos semánticos reales de sectores, residentes y POIs.
- [x] Autenticación JWT y guards de autorización por roles (RBAC).
- [x] Módulo territorial con soporte de polígonos GeoJSON y control de 200 a 250 familias por sector.
- [x] Mapeo de Puntos de Interés (POIs) compatibles con OpenStreetMap (RFC 7946 GeoJSON) y búsqueda Haversine.
- [x] Motor de creación y gestión de reportes de incidentes.
- [x] Pruebas de integración automatizadas contra base de datos PostgreSQL real (10/10 pasando).

### Fase 2: Red Interbarrial, Democracia y Participación Comunitaria
- [x] Especificación técnica completa de HUs: `HU-006`, `HU-010`, `HU-011`, `HU-012`, `HU-013`.
- [x] Definición de contratos de API para enlaces bilaterales interbarriales (`BarrioLink`).
- [x] Definición de contratos para encuestas democráticas (`CommunityPoll` con 1 voto por persona).
- [x] Definición de contratos para solicitudes de infraestructura con sumatoria de firmas ciudadanas (`InfrastructureRequest`).
- [x] Especificación de consola de moderación y régimen sancionatorio de usuarios (`UserSanction`).

### Fase 3: Prevención Situacional Avanzada e Integración Institucional
- [x] Especificación técnica completa de HUs: `HU-007`, `HU-008`, `HU-009`, `HU-014`.
- [x] Contratos de API para módulo de casas vacías con visibilidad selectiva (`VacantHouse`).
- [x] Contratos de API para personas vulnerables y rutas de violencia intrafamiliar (`VulnerablePerson`).
- [x] Especificación de API institucional para consumo por autoridades (`X-API-KEY`).
- [x] Algoritmos de análisis de zonas críticas y mapas de calor espacio-temporales (`hotspots`).
