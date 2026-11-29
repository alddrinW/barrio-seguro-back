# HU-007: Derivación Institucional a Autoridades y API de Integración Externa

## 1. Metadatos
- **Código:** HU-007
- **Módulo:** Módulo 2: Reportes de Incidentes & Módulo 7: Administración y Estadísticas
- **Requerimientos Vinculados:** RF-15, RF-42
- **Regla de Negocio:** RN-10
- **Prioridad:** Alta (Fase 1 y Fase 3)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como Presidente de barrio o autoridad pública acreditada (Policía Nacional, Agente de Tránsito, Dependencia Municipal),
quiero derivar formalmente un incidente reportado por los vecinos a la autoridad competente con registro de radicado, y disponer de una API segura de integración para que sistemas institucionales consuman y actualicen los casos,
para transformar las alertas ciudadanas en acciones gubernamentales verificables con trazabilidad de respuesta.

## 3. Contexto de Negocio Justificado
A menudo los reportes comunitarios quedan en meras quejas sin canalizarse a la entidad competente, o cuando se presentan oficios físicos, se extravían sin número de expediente. Esta funcionalidad estructura el despacho formal hacia entidades oficiales, genera una ficha digital de derivación (con hora, entidad receptora y número de radicado) y habilita una API protegida con API Keys y tokens OAuth/JWT para que sistemas de despacho policial o videovigilancia municipal sincronicen datos en doble vía.

## 4. Precondiciones
- El incidente debe estar en estado `RECIBIDO` o `EN_REVISION`.
- El solicitante de la derivación debe poseer el rol `PRESIDENTE`, `DIRECTIVA` o `SUPERADMIN`.
- Para el consumo de la API externa (RF-42), el sistema de la autoridad debe presentar una `X-API-KEY` autorizada y activa.

## 5. Flujo Principal (Happy Path)
1. La directiva barrial revisa un reporte de daño en vía pública o riesgo de seguridad y envía una petición a `POST /api/incidents/:id/derivations`.
2. El sistema valida los datos: `authorityType` (`POLICIA_NACIONAL`, `MUNICIPIO`, `TRANSITO`, `BOMBEROS`, `EMPRESA_ELECTRICA`), `officialDocketNumber` (número de oficio o radicado) y notas de la derivación.
3. El backend actualiza el estado del reporte a `DERIVADO` y crea un registro en `IncidentDerivation`.
4. El sistema despacha una notificación formal automática por correo electrónico a la casilla institucional de la autoridad receptora con el enlace al expediente.
5. El agente de la autoridad acreditada consume el caso a través de la API externa en `GET /api/v1/external/incidents/:docket` utilizando su API Key.
6. La autoridad ejecuta la intervención física y actualiza el expediente a través de `POST /api/v1/external/incidents/:docket/response` adjuntando el informe de respuesta oficial.
7. El sistema registra la respuesta, transiciona el estado a `ATENDIDO` y notifica a los vecinos.

## 6. Flujos Alternativos y Excepciones
- **FA-01 (API Key Inválida o Revocada RF-42):** Si un sistema externo envía una clave no reconocida, el backend rechaza inmediatamente la petición con HTTP 401 Unauthorized.
- **FA-02 (Derivación Duplicada a la Misma Autoridad):** Si se intenta registrar dos veces la misma derivación sin resolución previa, el backend retorna HTTP 409 Conflict.
- **FA-03 (Autoridades sin Integración Digital):** En caso de dependencias públicas sin sistema informático, la ficha digital generada por el backend puede imprimirse o exportarse como documento PDF oficial para entrega en ventanilla física.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Derivación formal de un incidente a la Policía Comunitaria
  Dado que existe un reporte de seguridad validado con ID "inc-seg-01"
  Y el Presidente del barrio está autenticado
  Cuando envía POST a "/api/incidents/inc-seg-01/derivations" con autoridad "POLICIA_NACIONAL" y número de oficio "OF-2026-POL-88"
  Entonces el sistema responde con código HTTP 201
  Y el estado del reporte transiciona a "DERIVADO"
  Y se crea el registro formal en la tabla "IncidentDerivation".

Escenario: Actualización de caso mediante API externa por la Policía
  Dado que un sistema de policía municipal posee una "X-API-KEY" válida
  Cuando envía una actualización a "/api/v1/external/incidents/OF-2026-POL-88/response" con novedad "Patrullero despachado, novedad controlada"
  Entonces el sistema responde con código HTTP 200
  Y el estado del incidente se actualiza a "ATENDIDO"
  Y la novedad se asienta en la bitácora inmutable.

Escenario: Rechazo de consumo externo sin credenciales institucionales
  Dado que un cliente externo invoca la API institucional sin API Key válida
  Cuando consulta "/api/v1/external/incidents"
  Entonces el backend responde con HTTP 401
  Y no se revelan datos de incidentes ni ubicaciones.
```

## 8. Reglas de Negocio e Invariantes
- **RN-10:** El sistema no reemplaza a las líneas 911 ni a los cuerpos de socorro; la derivación es una articulación institucional de seguimiento.
- **RN-10.1:** Todo cambio efectuado por una autoridad vía API queda registrado con la identidad de la entidad externa en `AuditLog`.
- **RN-12:** Ninguna derivación puede ser eliminada del expediente.

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Derivación a Autoridades (RF-15)
- **Ruta:** `POST /api/incidents/:id/derivations`
- **Headers:** `Authorization: Bearer <token_directiva>`
- **Request Body:**
```json
{
  "authorityType": "MUNICIPIO",
  "department": "Dirección Metropolitana de Obras Públicas",
  "officialDocketNumber": "OF-2026-DMOP-4590",
  "priorityLevel": "ALTA",
  "contactEmail": "denuncias.obras@municipio.gob.ec",
  "instructions": "Se requiere inspección urgente de colector y reposición de tapas de pozo."
}
```
- **Response Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "derivationId": "drv-1122-3344-5566",
    "incidentId": "a9c3d4e5-1234-5678-9abc-def012345678",
    "authorityType": "MUNICIPIO",
    "officialDocketNumber": "OF-2026-DMOP-4590",
    "status": "DERIVADO",
    "derivationDate": "2026-11-28T18:40:00.000Z"
  },
  "message": "Incidente derivado formalmente a la autoridad municipal."
}
```

### 9.2 Endpoint de API Externa para Autoridades (RF-42)
- **Ruta:** `POST /api/v1/external/incidents/:docket/response`
- **Headers:** `X-API-KEY: sec_live_policia_quito_2026_xyz`
- **Request Body:**
```json
{
  "interventionStatus": "ATENDIDO",
  "officialReport": "Cuadrilla 4 acudió a las 09:30. Se colocó nueva tapa de hormigón armado y se señalizó el área.",
  "officerInCharge": "Ing. Marco Silva - Supervisor Zona Norte"
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Actualización institucional asentada con éxito."
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Botón "Derivar a Autoridad" disponible en la vista detallada del reporte.
2. **Form Interaction:** Selector de entidad pública (Policía, Municipio, Tránsito) con campo de radicado.
3. **Dispatching:** Indicador de generación del expediente digital oficial.
4. **Derived View:** Ficha de radicado con número de trámite oficial y fecha de entrega.
5. **Awaiting Response:** Contador de días transcurridos desde la derivación institucional.
6. **Resolved by Authority:** Tarjeta con informe de la autoridad oficial y sello digital.
7. **Error / Unauthorized:** Bloqueo de derivación si el usuario no tiene rol de presidencia o directiva.

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `POST /api/incidents/:id/derivations`
- `GET /api/incidents/:id/derivations`
- `GET /api/v1/external/incidents` (RF-42)
- `POST /api/v1/external/incidents/:docket/response` (RF-42)

### 10.2 Modelos Prisma
- **`IncidentDerivation`**: `id`, `incidentId`, `sectorId`, `derivedById`, `authorityType`, `department`, `officialDocketNumber`, `priorityLevel`, `contactEmail`, `instructions`, `responseReport`, `respondedAt`, `status` (`EN_TRAMITE`, `ATENDIDO`, `DESESTIMADO`), `createdAt`.
- **`ExternalApiKey`**: `id`, `clientName`, `keyHash`, `role`, `isActive`, `lastUsedAt`.

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Validación con suite de pruebas integradas contra base de datos PostgreSQL real.
- **Casos Validados:** Creación de derivación formal con número de radicado; transición automática de estado en `IncidentAlert`; consumo con autenticación por `X-API-KEY` de sistema externo; rechazo de claves revocadas.
- **Limpieza:** Sin scripts de pruebas abandonados en el repositorio.
