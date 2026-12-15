# HU-006: Red Interbarrial, Vinculación Bilateral y Difusión de Alertas Compartidas

## 1. Metadatos
- **Código:** HU-006
- **Módulo:** Módulo 4: Red Interbarrial
- **Requerimientos Vinculados:** RF-23, RF-24, RF-25, RF-26, RF-27
- **Regla de Negocio:** RN-05
- **Prioridad:** Alta (Crítica para Fase 2)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como Presidente de un barrio,
quiero solicitar y formalizar la vinculación interbarrial bilateral con barrios vecinos contiguos, compartir reportes críticos según su nivel de visibilidad, acceder a una consola analítica consolidada y comunicarme por un canal seguro entre presidentes,
para coordinar la seguridad y prevención en cuadrantes limítrofes y evitar que infractores operen con impunidad cruzando de una calle a otra.

## 3. Contexto de Negocio Justificado
Los límites entre barrios suelen ser las zonas más desprotegidas de las ciudades. Cuando ocurre un delito en una frontera barrial, los grupos de mensajería del barrio A no se enteran de lo que ocurre a 50 metros en el barrio B. La Red Interbarrial rompe el aislamiento geográfico mediante convenios formales de vinculación aprobados por ambos presidentes (RN-05), habilitando un canal seguro para compartir alertas perimetrales y consolidar estadísticas conjuntas.

## 4. Precondiciones
- Ambos barrios deben estar registrados y contar con un `PRESIDENTE` titular activo.
- Para vincular dos barrios, no debe existir una vinculación previa activa o pendiente entre ellos.
- Para compartir un reporte interbarrial, el reporte debe pertenecer a un barrio con vínculos activos (RN-05).

## 5. Flujo Principal (Happy Path)
1. El Presidente del Barrio A envía una solicitud de vinculación a `POST /api/interbarrial/links/request` indicando el `targetSectorId` (Barrio B) y la justificación comunitaria.
2. El sistema crea un registro en `BarrioLink` con estado `PENDIENTE`.
3. El Presidente del Barrio B recibe la notificación y consulta sus solicitudes entrantes en `GET /api/interbarrial/links/pending`.
4. El Presidente del Barrio B acepta la vinculación mediante `PATCH /api/interbarrial/links/:id/accept`.
5. El sistema actualiza el estado a `ACEPTADO`, formaliza el vínculo bilateral y activa el canal de comunicación seguro entre ambos presidentes (`InterbarrialChat`).
6. Cuando se produce un incidente en Barrio A con visibilidad configurada como `BARRIOS_VINCULADOS` (RF-25), el Presidente o el sistema comparte el reporte en `POST /api/interbarrial/broadcast` (RF-24).
7. Los vecinos del Barrio B reciben la alerta perimetral en su feed y mapa cartográfico, marcando la procedencia interbarrial.
8. Ambos presidentes acceden a la vista consolidada en `GET /api/interbarrial/stats/consolidated` (RF-26).

## 6. Flujos Alternativos y Excepciones
- **FA-01 (Rechazo de Vinculación):** Si el Presidente del Barrio B no desea vincularse, envía `PATCH /api/interbarrial/links/:id/reject`; el vínculo transiciona a `RECHAZADO` y se emite la notificación correspondiente.
- **FA-02 (Intento de Compartir sin Vínculo Aceptado RN-05):** Si un usuario intenta emitir un reporte a un barrio no vinculado, el backend rechaza la operación con código HTTP 403 Forbidden.
- **FA-03 (Desvinculación Unilateral):** Cualquiera de los dos presidentes puede disolver el convenio bilateral mediante `DELETE /api/interbarrial/links/:id`; los reportes compartidos previamente conservan su registro histórico pero se suspenden nuevas difusiones.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Vinculación bilateral exitosa entre dos barrios
  Dado que el Presidente del Barrio "La Floresta" solicita vinculación con "Bellavista"
  Y el Presidente de "Bellavista" aprueba la solicitud
  Cuando procesa "PATCH /api/interbarrial/links/:id/accept"
  Entonces el sistema responde con HTTP 200
  Y el estado de vinculación queda en "ACEPTADO"
  Y se habilita el canal de comunicación entre presidentes.

Escenario: Difusión de reporte a barrios vinculados
  Dado que existe un vínculo activo entre "La Floresta" y "Bellavista"
  Y en "La Floresta" se emite un reporte de seguridad con visibilidad "BARRIOS_VINCULADOS"
  Cuando el Presidente difunde el reporte
  Entonces los vecinos de ambos barrios visualizan el reporte en sus mapas
  Y el reporte indica el barrio de origen de la alerta.

Escenario: Bloqueo de difusión a barrio no vinculado
  Dado que "La Floresta" no posee convenio con "Sector Cumbayá"
  Cuando intenta compartir una alerta con dicho barrio
  Entonces el sistema responde con HTTP 403 Forbidden
  Y el reporte no es transmitido.
```

## 8. Reglas de Negocio e Invariantes
- **RN-05:** Compartir un reporte o alerta con otro barrio exige un vínculo formalmente aceptado por los presidentes de ambos barrios.
- **RN-05.1:** La visibilidad puede ser `SOLO_BARRIO`, `BARRIOS_VINCULADOS` o `SOLO_AUTORIDADES`.
- **RN-05.2:** Los mensajes en el canal interbarrial son auditados y restringidos a los presidentes de barrios vinculados.

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Solicitud de Vinculación
- **Ruta:** `POST /api/interbarrial/links/request`
- **Headers:** `Authorization: Bearer <token_presidente>`
- **Request Body:**
```json
{
  "targetSectorId": "b3e34b12-9c1a-4d43-85f2-95b6cf716d11",
  "notes": "Coordinación de seguridad en la avenida limítrofe Coruña y González Suárez"
}
```
- **Response Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "linkId": "lnk-7711-2233-4455",
    "initiatorSectorId": "7a6a31ce-aeab-4274-afd9-a034d856b960",
    "targetSectorId": "b3e34b12-9c1a-4d43-85f2-95b6cf716d11",
    "status": "PENDIENTE",
    "requestedAt": "2026-11-28T18:35:00.000Z"
  },
  "message": "Solicitud de vinculación interbarrial enviada al presidente vecino."
}
```

### 9.2 Endpoint de Canal Seguro entre Presidentes (RF-27)
- **Ruta:** `POST /api/interbarrial/messages`
- **Request Body:**
```json
{
  "linkId": "lnk-7711-2233-4455",
  "message": "Estimado colega, detectamos vehículo sospechoso gris placas Pichincha saliendo hacia su sector."
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "messageId": "msg-8899-0011",
    "senderSector": "Sector La Floresta",
    "sentAt": "2026-11-28T18:36:00.000Z"
  }
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Mapa de conexiones que visualiza barrios vecinos contiguos con estados de enlace.
2. **Pending Outgoing:** Tarjeta con estado "Solicitud de alianza enviada; esperando confirmación del Presidente vecino".
3. **Pending Incoming:** Notificación clara para el Presidente receptor con opciones "Aceptar Alianza" o "Declinar".
4. **Active Link:** Dashboard conjunto con métricas compartidas y selector de difusión interbarrial.
5. **Direct Channel:** Interfaz sobria de chat entre líderes barriales sin distracciones.
6. **Error State:** Alerta explicativa ante intento de enlace duplicado o rechazo de solicitud.
7. **Terminated Link:** Vista de convenio concluido con preservación del registro histórico de reportes.

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `POST /api/interbarrial/links/request`
- `GET /api/interbarrial/links/pending`
- `PATCH /api/interbarrial/links/:id/accept`
- `PATCH /api/interbarrial/links/:id/reject`
- `POST /api/interbarrial/broadcast` (Compartir alerta)
- `POST /api/interbarrial/messages` (Canal entre presidentes)
- `GET /api/interbarrial/stats/consolidated`

### 10.2 Modelos Prisma
- **`BarrioLink`**: `id`, `initiatorSectorId`, `targetSectorId`, `status` (`PENDIENTE`, `ACEPTADO`, `RECHAZADO`, `DISUELTO`), `notes`, `requestedAt`, `respondedAt`.
- **`InterbarrialMessage`**: `id`, `linkId`, `senderUserId`, `message`, `sentAt`, `isRead`.
- **`SharedIncident`**: `id`, `incidentId`, `originSectorId`, `sharedWithSectorId`, `sharedAt`.

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Pruebas E2E de vinculación entre dos sectores reales sembrados en PostgreSQL.
- **Casos Validados:** Creación de solicitud de vinculación; aceptación formal por presidente objetivo; rechazo ante falta de convenio (RN-05); verificación de aislamiento de reportes cuando la visibilidad es `SOLO_BARRIO`.
- **Limpieza:** Ejecución en sandbox y purga de cualquier script temporal.
