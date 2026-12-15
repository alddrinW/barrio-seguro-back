# Documentación Técnica Integral - Barrio Seguro Backend
## Sistema de Reportes Interbarrial, Seguridad Ciudadana y Gestión Comunitaria

---

## 1. Descripción General y Dominio del Sistema

**Barrio Seguro** es una plataforma backend de alta disponibilidad diseñada para digitalizar, estructurar y potenciar la autogestión comunitaria, la seguridad ciudadana colaborativa, la red interbarrial y la articulación formal con autoridades institucionales (Policía Nacional, Agencias de Tránsito y Gobiernos Municipales).

El sistema sustituye los canales informales de mensajería (grupos de chat) mediante una plataforma estructurada con:
- **Trazabilidad y Cero Rumores:** Validación previa configurable por la directiva para mitigar información falsa, mientras que las emergencias críticas se difunden de forma instantánea.
- **Red Interbarrial:** Vinculación bilateral consensuada entre presidentes de barrios colindantes para compartir alertas perimetrales y mapas de inteligencia conjunta.
- **Privacidad y Cuidado Comunitario:** Módulos de acceso restringido para personas vulnerables (adultos mayores, personas con discapacidad), rutas confidenciales de orientación en violencia intrafamiliar y avisos de casas desocupadas temporalmente con visibilidad selectiva.
- **Gobernanza Democrática:** Censo vecinal con límite de 200 a 250 familias por sector, convocatorias geolocalizadas, votaciones vinculantes con la regla inquebrantable de 1 voto por vecino verificado y peticiones de infraestructura con sumatoria de firmas ciudadanas.
- **Integración Institucional:** Derivación formal de incidentes a dependencias públicas y API externa para consumo de autoridades.

---

## 2. Ecosistema Tecnológico de Producción
- **Lenguaje de Programación:** TypeScript 5.8 / Node.js 22 LTS (ES Modules nativos)
- **Framework Web de Aplicación:** Express 5.3 con tipado estricto
- **Motor de Base de Datos Relacional:** PostgreSQL 18.3
- **Mapeador Objeto-Relacional (ORM):** Prisma ORM 6.19
- **Seguridad Criptográfica:** JSON Web Tokens (`jsonwebtoken`), hashing de contraseñas con `bcryptjs` (salt cost = 10)
- **Validación de Esquemas y Contratos:** Zod 3.24
- **Seguridad Perimetral HTTP:** Helmet 8.3 (cabeceras de seguridad CSP, HSTS, X-Frame-Options), CORS 2.8
- **Trazabilidad de Tráfico:** Morgan 1.12 en formato estandarizado
- **Estándares Espaciales y Cartográficos:** WGS84 (EPSG:4326), RFC 7946 GeoJSON FeatureCollection para compatibilidad nativa con OpenStreetMap y Leaflet
- **Documentación de APIs:** OpenAPI 3.0.3, Swagger UI interactivo montado en `/api/docs`
- **Suite de Pruebas Automatizadas:** Supertest 7.3 + TSX contra cluster PostgreSQL real

---

## 3. Diagrama de Arquitectura en Capas y Flujo del Sistema

La arquitectura adopta el patrón **Layered Architecture (Arquitectura en Capas)** desacoplada, con separación estricta de responsabilidades (*Separation of Concerns*) y flujo de control unidireccional:

```mermaid
flowchart TD
    subgraph CLIENTS["Capa de Clientes y Consumidores"]
        MOBILE["App Móvil Residentes (Flutter / React Native)"]
        WEB_ADMIN["Portal Web Directiva y Presidencia"]
        AUTHORITY_SYS["Sistemas Externos de Autoridades (API Clients)"]
        SWAGGER["Swagger UI Explorer (/api/docs)"]
    end

    subgraph PERIMETER["Capa Perimetral HTTP (src/app.ts)"]
        HELMET["Helmet (Cabeceras HTTP de Seguridad)"]
        CORS["CORS Policy (Validación de Origen)"]
        PARSER["JSON Parser (10MB Max Body)"]
        LOGGER["Morgan Logger (Trazabilidad HTTP)"]
    end

    subgraph ROUTING["Capa de Enrutamiento (src/routes/index.ts)"]
        API_ROUTER["API Global Router (/api)"]
        DOCS_ROUTER["Swagger Router (/docs)"]
        HEALTH["Health Check (/health)"]
    end

    subgraph MIDDLEWARE["Capa de Interceptores y Seguridad (src/middlewares/)"]
        JWT_AUTH["authenticateToken (Validación JWT & Estado de Cuenta)"]
        RBAC_GUARD["authorizeRoles (SUPERADMIN, PRESIDENTE, DIRECTIVA, etc.)"]
        ZOD_VALID["validateRequest (Validación Estricta con Zod)"]
        ERROR_HDL["errorHandler (Manejador Centralizado de Excepciones)"]
    end

    subgraph MODULES["Capa de Módulos de Negocio (src/modules/)"]
        MOD_AUTH["AuthModule (Login, Perfil, Traspaso Presidencia)"]
        MOD_SECTORS["SectorsModule (Barrios, Sectores, Capacidad)"]
        MOD_USERS["UsersModule (Censo, Verificación Vecinal)"]
        MOD_INCIDENTS["IncidentsModule (Reportes, Validación, Derivaciones)"]
        MOD_EMERGENCIES["EmergenciesModule (Botón Pánico, Notificaciones)"]
        MOD_INTERBARRIAL["InterbarrialModule (Alianzas, Alertas Cruzadas)"]
        MOD_CARE["CareModule (Vulnerables, Casas Seguras, VIF)"]
        MOD_COMMUNITY["CommunityModule (Asambleas, Votaciones, Obras)"]
        MOD_ADMIN["AdminModule (Moderación, Sanciones, Auditoría)"]
        MOD_ANALYTICS["AnalyticsModule (Hotspots, Mapas de Calor, Exportación)"]
    end

    subgraph PERSISTENCE["Capa de Persistencia y Datos (PostgreSQL 18 + Prisma)"]
        PRISMA_CLIENT["Prisma ORM Client (Singleton)"]
        POSTGRES_DB[("PostgreSQL 18 (barrio_seguro_db)")]
    end

    CLIENTS --> PERIMETER
    PERIMETER --> ROUTING
    ROUTING --> MIDDLEWARE
    MIDDLEWARE --> MODULES
    MODULES --> PRISMA_CLIENT
    PRISMA_CLIENT --> POSTGRES_DB
```

---

## 4. Diagrama Entidad-Relación (ER) Integral del Sistema

El modelo relacional garantiza integridad referencial, índices espaciales y restricciones de unicidad compuestas:

```mermaid
erDiagram
    Sector ||--o{ User : "contiene residentes"
    Sector ||--o{ CommunityEvent : "alberga eventos"
    Sector ||--o{ IncidentAlert : "registra incidentes"
    Sector ||--o{ VacantHouse : "monitorea ausencias"
    Sector ||--o{ VulnerablePerson : "protege vulnerables"
    Sector ||--o{ CommunityPoll : "convoca votaciones"
    Sector ||--o{ InfrastructureRequest : "gestiona mejoras"
    Sector ||--o{ BarrioLink : "inicia convenios"
    Sector ||--o{ AuditLog : "audita mutaciones"

    User ||--o{ IncidentAlert : "reporta hechos"
    User ||--o{ IncidentUpdate : "aporta novedades"
    User ||--o{ EmergencyAlert : "activa panico"
    User ||--o{ EventAttendance : "confirma asistencia"
    User ||--o{ PollVoteRecord : "emite 1 voto"
    User ||--o{ InfrastructureEndorsement : "respalda obra"
    User ||--o{ UserSanction : "recibe sanciones"
    User ||--o{ VacantHouse : "titular de vivienda"

    IncidentAlert ||--o{ IncidentUpdate : "posee historial"
    IncidentAlert ||--o{ IncidentDerivation : "se canaliza a"

    VulnerablePerson ||--o{ VulnerableSupportContact : "vincula auxilio"
    CommunityPoll ||--o{ PollOption : "ofrece opciones"
    PollOption ||--o{ PollVoteRecord : "acumula sufragios"
    InfrastructureRequest ||--o{ InfrastructureEndorsement : "suma firmas"
    BarrioLink ||--o{ InterbarrialMessage : "conecta chat"

    Sector {
        string id PK
        string name
        string code UK
        string city
        int maxFamilies
        float centerLat
        float centerLng
        json boundaryGeoJson
        boolean requireReportValidation
    }

    User {
        string id PK
        string sectorId FK
        string nationalId UK
        string email UK
        string passwordHash
        string firstName
        string lastName
        string role
        string verificationStatus
        int warningCount
        datetime suspendedUntil
    }

    IncidentAlert {
        string id PK
        string incidentCode UK
        string sectorId FK
        string userId FK
        string title
        string description
        string category
        string urgency
        string status
        boolean isAnonymous
        boolean isValidated
        float latitude
        float longitude
        json mediaUrls
    }

    IncidentDerivation {
        string id PK
        string incidentId FK
        string authorityType
        string officialDocketNumber
        string status
        datetime derivationDate
    }

    EmergencyAlert {
        string id PK
        string emergencyCode UK
        string userId FK
        float latitude
        float longitude
        string emergencyType
        string status
        datetime dispatchedAt
    }

    BarrioLink {
        string id PK
        string initiatorSectorId FK
        string targetSectorId FK
        string status
        datetime requestedAt
        datetime respondedAt
    }

    CommunityPoll {
        string id PK
        string sectorId FK
        string title
        datetime closingDate
        string status
    }

    PollVoteRecord {
        string id PK
        string pollId FK
        string userId FK
        string optionId FK
        datetime votedAt
    }

    InfrastructureRequest {
        string id PK
        string sectorId FK
        string title
        string category
        int signaturesGoal
        int currentSignaturesCount
        string status
    }
```

---

## 5. Diagramas de Secuencia: Flujos Reales de Interacción entre Roles

A continuación se ilustra cómo interactúan de punta a punta los diferentes actores en escenarios operativos de producción:

### 5.1 Flujo 1: Reporte Ordinario de Incidente, Validación Directiva y Derivación Policial

```mermaid
sequenceDiagram
    autonumber
    actor Vecino as Vecino Verificado
    participant API as Backend REST API
    actor Presidente as Presidente de Barrio
    actor Policia as Autoridad Policial

    Vecino->>API: POST /api/incidents (Reporte: VIALIDAD, urgencia: IMPORTANTE)
    API->>API: Valida schema Zod y regla RN-03 (sin difamación)
    API-->>Vecino: HTTP 201 Created (REP-2026-0045, status: RECIBIDO, isValidated: false)

    Presidente->>API: GET /api/incidents/pending-validation
    API-->>Presidente: Lista de incidentes pendientes de validación
    Presidente->>API: PATCH /api/incidents/:id/validate (isValidated: true)
    API->>API: Actualiza status: EN_REVISION y marca validatedAt
    API-->>Presidente: HTTP 200 OK (Reporte habilitado para difusión vecinal)

    Presidente->>API: POST /api/incidents/:id/derivations (Entidad: POLICIA, Oficio: OF-2026-POL-88)
    API->>API: Registra derivación formal e inserta en AuditLog
    API-->>Policia: Notificación institucional y despacho de expediente digital
    API-->>Presidente: HTTP 201 Created (Status: DERIVADO)

    Policia->>API: POST /api/v1/external/incidents/OF-2026-POL-88/response (X-API-KEY)
    API->>API: Asienta respuesta oficial e inscribe status: ATENDIDO
    API-->>Vecino: Notificación de resolución oficial del reporte
```

### 5.2 Flujo 2: Activación del Botón de Pánico, Notificación Perimetral y Escalamiento

```mermaid
sequenceDiagram
    autonumber
    actor Vecino as Vecino en Riesgo
    participant API as Backend REST API
    actor Cercanos as Vecinos Cercanos (Radio 500m)
    actor Directiva as Presidente / Directiva
    actor Policia as Cuadrante Policial

    Vecino->>API: POST /api/emergencies/panic-trigger (Coords GPS, Tipo: DELITO_EN_CURSO)
    API->>API: Ejecuta filtro Haversine < 500m y omite validación directiva (RN-02)
    API-->>Vecino: HTTP 201 Created (EMG-2026-0012, Instrucción: LLAMAR 911 RN-10)

    par Despacho Multicanal Simultáneo (< 10 segundos, RNF-07)
        API-->>Cercanos: Notificación Push de Emergencia y Alarma Sonora
        API-->>Directiva: Notificación Push + SMS Prioritario de Auxilio
    end

    Note over API: Temporizador de confirmación de lectura (60 segundos)
    alt Vecino cercano confirma lectura
        Cercanos->>API: POST /api/emergencies/:id/confirm-read
        API-->>Vecino: Actualización: "Vecinos cercanos respondiendo"
    else Nadie responde en 60 segundos (Escalamiento RF-21)
        API->>API: Activa protocolo de escalamiento
        API-->>Directiva: Alerta SMS crítica por falta de acuse
        API-->>Policia: Despacho prioritario a patrulla de cuadrante
    end
```

### 5.3 Flujo 3: Vinculación Interbarrial Bilateral y Alertas Compartidas

```mermaid
sequenceDiagram
    autonumber
    actor PresA as Presidente Barrio La Floresta
    participant API as Backend REST API
    actor PresB as Presidente Barrio Bellavista
    actor VecinosB as Vecinos Barrio Bellavista

    PresA->>API: POST /api/interbarrial/links/request (targetSectorId: Bellavista)
    API->>API: Crea BarrioLink en estado PENDIENTE
    API-->>PresB: Notificación de solicitud de alianza interbarrial

    PresB->>API: PATCH /api/interbarrial/links/:id/accept
    API->>API: Formaliza vínculo bilateral (status: ACEPTADO, RN-05)
    API-->>PresA: Notificación: Alianza interbarrial activa

    Note over PresA,PresB: Ocurre un hecho de seguridad en la frontera barrial
    PresA->>API: POST /api/interbarrial/broadcast (incidenteId, visibilidad: BARRIOS_VINCULADOS)
    API->>API: Valida convenio bilateral activo entre ambos sectores
    API-->>VecinosB: Difusión de la alerta perimetral en mapa y feed
    PresA->>API: POST /api/interbarrial/messages (Canal privado entre presidentes)
    API-->>PresB: Mensaje seguro recibido en consola interbarrial
```

### 5.4 Flujo 4: Consulta Democrática Comunitaria (1 Voto por Vecino Verificado)

```mermaid
sequenceDiagram
    autonumber
    actor Directiva as Presidente / Directiva
    participant API as Backend REST API
    actor Vecino1 as Vecino Verificado A
    actor Vecino2 as Vecino No Verificado B

    Directiva->>API: POST /api/community/polls (Opciones: Aprobar/Rechazar obra, fecha cierre)
    API->>API: Crea CommunityPoll en estado ABIERTA
    API-->>Vecino1: Notificación de consulta comunitaria abierta

    Vecino1->>API: POST /api/community/polls/:id/vote (optionId: "Aprobar")
    API->>API: Valida verificación vecinal y unicidad (PollVoteRecord @@unique)
    API-->>Vecino1: HTTP 201 Created (Comprobante digital de voto)

    Vecino1->>API: POST /api/community/polls/:id/vote (Intento de segundo voto)
    API->>API: Intercepta infracción de clave única (RN-06)
    API-->>Vecino1: HTTP 409 Conflict ("Voto ya registrado previamente")

    Vecino2->>API: POST /api/community/polls/:id/vote (Vecino pendiente de verificación)
    API->>API: Middleware intercepta cuenta no verificada (RN-01)
    API-->>Vecino2: HTTP 403 Forbidden ("Solo vecinos verificados pueden votar")
```

---

## 6. Catálogo Exhaustivo de la API RESTful del Backend

Todos los endpoints retornan respuestas normalizadas en formato JSend: `{ "success": boolean, "data": any, "message": string }`.

| Método | Ruta del Endpoint | Guard de Acceso (RBAC) | Descripción Operativa |
|---|---|---|---|
| `POST` | `/api/auth/login` | Público | Autenticación con email/password y emisión de token JWT. |
| `GET` | `/api/auth/profile` | Autenticado | Obtención del perfil activo del usuario autenticado. |
| `POST` | `/api/users/register-resident` | Público | Registro de vecinos nominal con asignación de sector. |
| `GET` | `/api/users/pending-verifications` | `PRESIDENTE`, `DIRECTIVA` | Bandeja de solicitudes de vecinos pendientes de aprobación. |
| `PATCH` | `/api/users/:id/verify` | `PRESIDENTE`, `DIRECTIVA` | Aprobación o rechazo formal de pertenencia barrial. |
| `POST` | `/api/sectors` | `SUPERADMIN` | Alta de nuevo sector con polígono GeoJSON y capacidad familiar. |
| `GET` | `/api/sectors` | Autenticado | Listado de sectores registrados con coordenadas y estadísticas. |
| `GET` | `/api/sectors/:id/stats` | Autenticado | Métricas de ocupación censal y cupo familiar disponible. |
| `POST` | `/api/sectors/:id/transfer-presidency` | `PRESIDENTE`, `SUPERADMIN` | Traspaso legal de presidencia con registro histórico inmutable. |
| `POST` | `/api/sectors/:id/invitations` | `PRESIDENTE`, `DIRECTIVA` | Generación de enlaces y códigos de invitación temporal. |
| `POST` | `/api/incidents` | `VECINO_VERIFICADO`, Directiva | Registro de reporte de incidente con ubicación y multimedia. |
| `GET` | `/api/incidents` | Autenticado | Listado paginado de reportes con filtros por tipo, fecha y estado. |
| `GET` | `/api/incidents/geojson` | Autenticado | Capa RFC 7946 GeoJSON FeatureCollection para OpenStreetMap. |
| `GET` | `/api/incidents/pending-validation` | `PRESIDENTE`, `DIRECTIVA` | Cola de reportes que requieren validación previa. |
| `PATCH` | `/api/incidents/:id/validate` | `PRESIDENTE`, `DIRECTIVA` | Validación o rechazo de reporte comunitario. |
| `PATCH` | `/api/incidents/:id/status` | Directiva, Autoridad | Transición de estado del reporte con nota de bitácora. |
| `POST` | `/api/incidents/:id/derivations` | `PRESIDENTE`, `DIRECTIVA` | Derivación formal a organismos de control (Policía, Municipio). |
| `POST` | `/api/emergencies/panic-trigger` | `VECINO_VERIFICADO` | Disparo del botón de pánico con alerta perimetral Haversine. |
| `POST` | `/api/emergencies/:id/confirm-read` | `VECINO_VERIFICADO` | Acuse de recibo de alerta de emergencia para frenar escalamiento. |
| `POST` | `/api/interbarrial/links/request` | `PRESIDENTE` | Solicitud bilateral de vinculación interbarrial. |
| `PATCH` | `/api/interbarrial/links/:id/accept` | `PRESIDENTE` | Aceptación de convenio bilateral entre barrios vecinos. |
| `POST` | `/api/interbarrial/broadcast` | `PRESIDENTE` | Compartición de alerta con barrios formalmente vinculados. |
| `POST` | `/api/interbarrial/messages` | `PRESIDENTE` | Canal de mensajería interna entre presidentes aliados. |
| `POST` | `/api/vacant-houses` | `VECINO_VERIFICADO` | Aviso preventivo de ausencia del hogar con vecinos de confianza. |
| `POST` | `/api/vacant-houses/:id/inspections` | Directiva, Policía | Registro de rondas de patrullaje a viviendas desocupadas. |
| `POST` | `/api/care/vulnerable-persons` | `PRESIDENTE`, `DIRECTIVA` | Registro reservado con consentimiento de personas vulnerables. |
| `GET` | `/api/care/vulnerable-persons` | `PRESIDENTE`, `DIRECTIVA` | Padrón confidencial de atención prioritaria. |
| `GET` | `/api/care/domestic-violence-directory` | `PRESIDENTE`, `DIRECTIVA` | Directorio reservado y rutas seguras de atención en VIF. |
| `GET` | `/api/care/useful-contacts` | Autenticado | Directorio público de auxilio (Policía, Bomberos, Ambulancias). |
| `POST` | `/api/events` | `PRESIDENTE`, `DIRECTIVA` | Convocatoria a asambleas barriales geolocalizadas. |
| `POST` | `/api/events/:id/attend` | `VECINO_VERIFICADO` | Confirmación en tiempo real de asistencia comunitaria. |
| `POST` | `/api/community/polls` | `PRESIDENTE`, `DIRECTIVA` | Apertura de consultas democráticas con opciones múltiples. |
| `POST` | `/api/community/polls/:id/vote` | `VECINO_VERIFICADO` | Emisión de sufragio único por vecino verificado. |
| `POST` | `/api/infrastructure/requests` | `VECINO_VERIFICADO` | Petición de mejoras urbanas y apertura de recolección de firmas. |
| `POST` | `/api/infrastructure/requests/:id/endorse` | `VECINO_VERIFICADO` | Adhesión ciudadana con firma digital respaldatoria. |
| `POST` | `/api/infrastructure/requests/:id/generate-dossier` | `PRESIDENTE`, `DIRECTIVA` | Generación de expediente técnico formal para el Municipio. |
| `POST` | `/api/admin/users/:id/sanctions` | `PRESIDENTE`, `SUPERADMIN` | Aplicación de advertencias, suspensiones o bloqueos de cuenta. |
| `GET` | `/api/admin/audit-logs` | `SUPERADMIN` | Consulta de bitácora inmutable de auditoría. |
| `GET` | `/api/analytics/hotspots` | Directiva, Autoridad | Análisis espacio-temporal de zonas críticas y horarios pico. |
| `POST` | `/api/analytics/reports/export` | Directiva, Autoridad | Compilación y exportación de reportes en PDF y Excel. |
| `GET` | `/api/v1/external/incidents` | `X-API-KEY` Autoridad | Consumo institucional de incidentes derivados por la API externa. |
| `POST` | `/api/v1/external/incidents/:docket/response` | `X-API-KEY` Autoridad | Asentamiento de novedades y cierre de intervenciones oficiales. |

---

## 7. Inteligencia Cartográfica y Mapeo Abierto (OpenStreetMap)

El backend de Barrio Seguro utiliza estándares geoespaciales libres y abiertos:
- **Sistema de Coordenadas:** WGS84 (EPSG:4326) expresado en grados decimales (latitud y longitud).
- **Fórmula de Haversine:** Implementada en `src/utils/geo.utils.ts` para cálculos esféricos precisos de proximidad en kilómetros:
  $$\Delta\sigma = 2 \arcsin \sqrt{\sin^2\left(\frac{\Delta\phi}{2}\right) + \cos\phi_1 \cos\phi_2 \sin^2\left(\frac{\Delta\lambda}{2}\right)}$$
  $$d = R \cdot \Delta\sigma \quad (R = 6371.0088\text{ km})$$
- **Exportación GeoJSON (RFC 7946):** Los endpoints `/api/pois/geojson` y `/api/incidents/geojson` retornan objetos `FeatureCollection` estándar consumibles directamente por capas vectoriales de Leaflet, MapLibre y OpenLayers.
- **Mapas de Calor y Cuadrantes Críticos (RF-16):** El endpoint `/api/analytics/hotspots` correlaciona concentraciones espaciales de incidentes dentro de un radio de tolerancia de 150 metros, desglosando la recurrencia por franjas horarias y días de la semana.

---

## 8. Seguridad Criptográfica, Privacidad y Gobernanza de Datos

1. **Hashing de Contraseñas:** Empleo de `bcryptjs` con factor de coste 10, resistente a ataques de fuerza bruta y diccionarios precomputados.
2. **Tokens de Sesión JWT:** Firmados criptográficamente mediante clave secreta de alta entropía (`JWT_SECRET`), con validez estricta de 24 horas y revocación mediante estado de cuenta (`isActive == false` o `verificationStatus == 'SUSPENDIDO'`).
3. **Segregación de Datos Sensibles (RN-04 / RN-11):**
   - El padrón de personas vulnerables y los registros de violencia intrafamiliar están completamente desacoplados del feed comunitario.
   - Las consultas Prisma aplican filtros obligatorios por rol en la capa de servicios; ningún vecino ordinario puede recuperar registros ajenos.
4. **Protección Perimetral:**
   - Cabeceras HTTP endurecidas vía `helmet`.
   - Límite de carga de payloads JSON a 10MB para prevenir ataques de denegación de servicio (DoS).
   - Sanitización estricta de esquemas de entrada en `validateRequest` con Zod.

---

## 9. Verificación de Calidad y Pruebas con Base de Datos Real

El sistema cuenta con una suite integral de pruebas automatizadas de integración ejecutadas contra un cluster PostgreSQL 18 real (`tsx test/backend.integration.test.ts`), validando los 10 flujos neurálgicos del backend con una tasa de éxito del 100% (10/10 pruebas pasando):

```text
==================================================================
INICIANDO PRUEBAS DE INTEGRACION END-TO-END CONTRA POSTGRESQL REAL
==================================================================
[TEST 1] Verificacion de Health Check -> HTTP 200 (healthy)
[TEST 2] Autenticacion con usuarios reales -> Tokens JWT emitidos y rechazo 401
[TEST 3] Consulta de Perfil Protegido con JWT -> Perfil recuperado con sector
[TEST 4] Gestion de Sectores y Control de Capacidad -> 3 sectores y cuota verificada
[TEST 5] Censo Barrial y Registro de Residentes -> Residente censado dentro de cupo
[TEST 6] Mapeo de POIs y Formato GeoJSON OpenStreetMap -> RFC 7946 FeatureCollection
[TEST 7] Convocatoria y Asistencia a Eventos Barriales -> Evento y asistencia confirmada
[TEST 8] Modulo Preventivo de Casas Vacias y Rondas -> Registro de ausencia y privacidad
[TEST 9] Modulo de Alertas y Denuncias Ciudadanas -> Reporte, GeoJSON y bitacora
[TEST 10] Dashboard Barrial y Metricas Globales -> Indicadores consolidados por sector
==================================================================
TODAS LAS PRUEBAS DE INTEGRACION COMPLETADAS CON EXITO (10/10)
==================================================================
```
