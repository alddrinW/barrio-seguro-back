# HU-010: Grupos Comunitarios, Convocatorias a Reuniones y Calendario Barrial

## 1. Metadatos
- **Código:** HU-010
- **Módulo:** Módulo 6: Comunidad y Participación
- **Requerimientos Vinculados:** RF-33, RF-34, RF-36
- **Prioridad:** Alta (Fase 1 y Fase 2)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como Presidente, miembro de la Directiva o líder barrial,
quiero crear grupos y comités temáticos (directiva, fiestas, deportes, comisiones), convocar a asambleas y reuniones comunitarias con ubicación geolocalizada en el mapa, calendario digital, recordatorios y confirmación de asistencia en tiempo real,
para dinamizar la organización comunitaria, garantizar el cuórum en las decisiones y mantener el tablero de anuncios barriales actualizado.

## 3. Contexto de Negocio Justificado
Uno de los grandes dolores de cabeza de los barrios es la baja asistencia a las asambleas generales y mingas comunitarias. Los avisos por volantes físicos o cadenas de texto se olvidan con facilidad y no permiten saber de antemano cuántos vecinos asistirán. Este módulo digitaliza el calendario de eventos barriales con geolocalización precisa (para orientar a los vecinos hacia la casa comunal o punto de encuentro), recordatorios automáticos y trazabilidad de confirmación de asistencia.

## 4. Precondiciones
- El usuario convocante debe ser un `PRESIDENTE`, `DIRECTIVA` o líder autorizado del sector.
- La fecha del evento debe ser futura al momento de la convocatoria.
- Las coordenadas del punto de encuentro deben ser válidas dentro del mapa del barrio.

## 5. Flujo Principal (Happy Path)
1. La directiva barrial crea un grupo temático en `POST /api/community/groups` (ej. "Comité de Seguridad y Alarmas Comunitarias", RF-33).
2. Para convocar a una asamblea barrial, la directiva envía una petición `POST /api/events` indicando: `title`, `description`, `eventType` (`ASAMBLEA_BARRIAL`, `MINGA_COMUNITARIA`, `SIMULACRO_SEGURIDAD`, `REUNION_SEGURIDAD`, `ACTIVIDAD_DEPORTIVA_CULTURAL`), `startDate`, `endDate`, `locationName`, `latitude`, `longitude` y `targetGroupId` opcional (RF-34).
3. El sistema valida los datos con Zod, crea el evento en estado `PROGRAMADO` y publica un aviso oficial en el tablero comunitario (`CommunityNotice`, RF-36).
4. El backend despacha recordatorios vía notificación Push a todos los vecinos verificados del sector.
5. Los vecinos ingresan al calendario y confirman su asistencia mediante `POST /api/events/:id/attend` marcando `attendanceStatus: "CONFIRMADO"` o `JUSTIFICADO`.
6. La directiva consulta en tiempo real el porcentaje de cuórum y lista de confirmados en `GET /api/events/:id/attendees`.
7. Al concluir la asamblea, la directiva marca el evento como `FINALIZADO` mediante `PATCH /api/events/:id/status`.

## 6. Flujos Alternativos y Excepciones
- **FA-01 (Cancelación o Reprogramación de Evento):** Si las condiciones climáticas o de fuerza mayor obligan a cancelar, la directiva envía `PATCH /api/events/:id/status` con estado `CANCELADO` y motivo; el backend notifica a todos los vecinos confirmados de inmediato.
- **FA-02 (Convocatoria Exclusiva de Grupo/Comité RF-33):** Si el evento es convocado únicamente para los miembros del "Comité de Fiestas", solo los integrantes asociados a dicho `groupId` visualizan la convocatoria en su calendario.
- **FA-03 (Publicación en Tablero de Anuncios RF-36):** La directiva puede publicar avisos no asociados a eventos (ej. "Corte de agua programado por el Municipio") a través de `POST /api/community/notices`.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Creación y difusión de asamblea barrial con geolocalización
  Dado que el Presidente del sector programa una "ASAMBLEA_BARRIAL" para el "2026-12-15 a las 19:00"
  Y asigna coordenadas de la Casa Comunal (-0.2104, -78.4891)
  Cuando envía la petición POST a "/api/events"
  Entonces el sistema responde con código HTTP 201
  Y el evento queda registrado con estado "PROGRAMADO"
  Y se genera un anuncio automático en el tablero comunitario.

Escenario: Confirmación de asistencia comunitaria
  Dado que existe una asamblea programada con ID "evt-asamblea-01"
  Y un vecino verificado desea confirmar su participación
  Cuando envía POST a "/api/events/evt-asamblea-01/attend" con status "CONFIRMADO"
  Entonces el sistema responde con HTTP 200
  Y el contador de asistentes confirmados se incrementa en 1.

Escenario: Rechazo de convocatoria con fecha pasada
  Dado que un usuario intenta convocar a una minga con fecha de inicio anterior a la actual
  Cuando el endpoint procesa la validación Zod
  Entonces el backend responde con código HTTP 400 Bad Request
  Y el evento no se crea.
```

## 8. Reglas de Negocio e Invariantes
- **RN-34.1:** Solo directivos y líderes acreditados pueden publicar eventos oficiales y convocatorias.
- **RN-34.2:** Cada vecino verificado solo puede emitir una confirmación de asistencia por evento (`@@unique([eventId, userId])`).
- **RN-36.1:** Los anuncios del tablero comunitario son moderados y oficiales.

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Creación de Convocatoria (RF-34)
- **Ruta:** `POST /api/events`
- **Headers:** `Authorization: Bearer <token_directiva>`
- **Request Body:**
```json
{
  "sectorId": "7a6a31ce-aeab-4274-afd9-a034d856b960",
  "title": "Asamblea General Extraordinaria: Plan de Seguridad 2027",
  "description": "Presentación del proyecto de alarmas comunitarias e informe de gestión directiva.",
  "eventType": "ASAMBLEA_BARRIAL",
  "startDate": "2026-12-15T19:00:00.000Z",
  "endDate": "2026-12-15T21:30:00.000Z",
  "locationName": "Casa Comunal La Floresta, Calle Lugo y Guipúzcoa",
  "latitude": -0.2104,
  "longitude": -78.4891
}
```
- **Response Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "eventId": "evt-7788-9900-1122",
    "title": "Asamblea General Extraordinaria: Plan de Seguridad 2027",
    "eventType": "ASAMBLEA_BARRIAL",
    "status": "PROGRAMADO",
    "startDate": "2026-12-15T19:00:00.000Z",
    "attendeesCount": 0,
    "createdAt": "2026-11-28T18:55:00.000Z"
  },
  "message": "Asamblea comunitaria convocada y publicada en el tablero barrial."
}
```

### 9.2 Endpoint de Confirmación de Asistencia
- **Ruta:** `POST /api/events/:id/attend`
- **Request Body:**
```json
{
  "attendanceStatus": "CONFIRMADO",
  "notes": "Asistiré en representación de la Familia Mendoza (Manzana 4)"
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "attendanceId": "att-1122-3344",
    "status": "CONFIRMADO",
    "confirmedAt": "2026-11-28T18:56:00.000Z"
  }
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Calendario barrial mensual interactivo con eventos destacados por color de categoría.
2. **Event Details Modal:** Ficha del evento con orden del día, mapa embebido y botón "Confirmar Asistencia".
3. **Attendance Toggled:** Estado interactivo con feedback instantáneo "Asistencia confirmada".
4. **Directiva Cuórum View:** Barra de progreso mostrando porcentaje de familias representadas para cuórum.
5. **Empty State:** "No hay eventos comunitarios programados para este mes".
6. **Cancellation Alert:** Banner destacado informando suspensión de evento y nuevo aviso de reprogramación.
7. **Notice Board View (Tablero RF-36):** Muro de anuncios comunitarios ordenado cronológicamente con fijación de comunicados prioritarios.

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `POST /api/community/groups` (RF-33)
- `GET /api/community/groups`
- `POST /api/events` (RF-34)
- `GET /api/events`
- `POST /api/events/:id/attend`
- `GET /api/events/:id/attendees`
- `POST /api/community/notices` (RF-36)
- `GET /api/community/notices`

### 10.2 Modelos Prisma
- **`CommunityGroup`**: `id`, `sectorId`, `name`, `description`, `category` (`DIRECTIVA`, `FIESTAS`, `DEPORTES`, `SEGURIDAD`, `OTRO`), `createdAt`.
- **`GroupMember`**: `id`, `groupId`, `userId`, `roleInGroup`, `joinedAt`.
- **`CommunityEvent`**: `id`, `sectorId`, `organizerUserId`, `title`, `description`, `eventType`, `startDate`, `endDate`, `locationName`, `latitude`, `longitude`, `status`, `createdAt`.
- **`EventAttendance`**: `id`, `eventId`, `userId`, `attendanceStatus`, `notes`, `confirmedAt`.
- **`CommunityNotice`**: `id`, `sectorId`, `authorUserId`, `title`, `content`, `isPinned`, `expiresAt`, `createdAt`.

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Pruebas automatizadas de integración contra base de datos PostgreSQL real.
- **Casos Validados:** Creación de grupos y eventos geolocalizados; confirmación de asistencia idempotente; verificación de unicidad de confirmación por vecino; consulta de eventos filtrados por sector.
- **Limpieza:** Ejecución limpia sin scripts residuales.
