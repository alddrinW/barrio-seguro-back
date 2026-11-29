# HU-011: Votaciones y Encuestas Comunitarias con Regla Estricta de Un Voto por Vecino

## 1. Metadatos
- **Código:** HU-011
- **Módulo:** Módulo 6: Comunidad y Participación
- **Requerimientos Vinculados:** RF-35
- **Regla de Negocio:** RN-06
- **Prioridad:** Media-Alta (Fase 2)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como Presidente o miembro de la Directiva barrial,
quiero crear votaciones y encuestas comunitarias con opciones cerradas, fechas límite y resultados auditables, y como vecino verificado quiero emitir mi voto secreto o público según corresponda,
para tomar decisiones democráticas transparentes garantizando matemáticamente la regla de un solo voto por vecino verificado sin manipulación ni duplicidad.

## 3. Contexto de Negocio Justificado
Las votaciones informales en grupos de chat (mensajes con "manitos arriba" o encuestas no verificadas) carecen de validez legal comunitaria: votan personas no residentes, usuarios con múltiples cuentas emiten votos duplicados y los resultados son cuestionados generando discordia. El backend de Barrio Seguro implementa un motor electoral seguro donde solo los vecinos verificados pueden votar, con restricción de unicidad estricta a nivel de base de datos (`@@unique([pollId, userId])`, RN-06).

## 4. Precondiciones
- Solo el `PRESIDENTE` o la `DIRECTIVA` del sector pueden abrir una consulta o votación.
- El votante debe ser un `VECINO_VERIFICADO` con estado activo perteneciente al sector.
- La votación debe encontrarse dentro de su ventana temporal de apertura (`status == "ABIERTA"`).

## 5. Flujo Principal (Happy Path)
1. El Presidente crea una consulta enviando una petición `POST /api/community/polls` con: `title`, `description`, `pollType` (`BINARIA`, `OPCION_MULTIPLE`, `ELECCION_COMITE`), `closingDate`, y la lista de `options` (ej. ["Aprobar instalación de cámara en parque", "Rechazar proyecto"]).
2. El sistema valida las fechas con Zod, crea el registro `CommunityPoll` y las opciones asociadas `PollOption` en estado `ABIERTA`.
3. Los vecinos verificados del sector reciben una notificación convocándolos a participar.
4. El vecino ingresa y envía su sufragio a `POST /api/community/polls/:id/vote` indicando la `optionId` elegida.
5. El backend verifica en una transacción atómica:
   - Que el vecino no haya votado previamente en esta encuesta.
   - Que pertenezca al sector de la votación.
   - Que la encuesta no haya caducado.
6. El sistema asienta el voto en la tabla `PollVoteRecord`, incrementa el contador de la opción elegida y retorna HTTP 201 Created con el comprobante digital de votación.
7. Al cumplirse la fecha de cierre o por orden de la directiva, la encuesta transiciona a `CERRADA` y se publican los resultados definitivos en `GET /api/community/polls/:id/results`.

## 6. Flujos Alternativos y Excepciones
- **FA-01 (Intento de Voto Duplicado RN-06):** Si un vecino intenta votar por segunda vez, la restricción de unicidad en la base de datos aborta la transacción y el backend responde con HTTP 409 Conflict: "El vecino ya ha emitido su voto en esta consulta".
- **FA-02 (Intento de Voto por Usuario No Verificado RN-01):** Si un usuario en estado `PENDIENTE_VERIFICACION` o colaborador externo intenta votar, se rechaza con HTTP 403 Forbidden.
- **FA-03 (Encuesta Cerrada o Vencida):** Si la petición de voto llega después de `closingDate`, el backend retorna HTTP 410 Gone indicando que el periodo de votación ha concluido.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Emisión exitosa de voto comunitario único
  Dado que existe una consulta abierta con ID "poll-alarma-01" en "Sector La Floresta"
  Y un vecino verificado que no ha sufragado emite su voto por la opción "Aprobar proyecto"
  Cuando envía la petición POST a "/api/community/polls/poll-alarma-01/vote"
  Entonces el sistema responde con código HTTP 201
  Y la opción seleccionada suma exactamente 1 voto
  Y queda registrado el sufragio del usuario.

Escenario: Bloqueo categórico de voto duplicado (RN-06)
  Dado que un vecino ya emitió su voto en la consulta "poll-alarma-01"
  Cuando intenta enviar un segundo voto para la misma consulta
  Entonces el sistema rechaza la transacción con código HTTP 409 Conflict
  Y el conteo de la encuesta no se altera.

Escenario: Bloqueo de voto a colaborador externo
  Dado que un usuario posee el rol "COLABORADOR_EXTERNO"
  Cuando intenta emitir un voto en una encuesta comunitaria
  Entonces el backend responde con código HTTP 403 Forbidden
  Y el voto es desestimado.
```

## 8. Reglas de Negocio e Invariantes
- **RN-06:** Cada vecino verificado tiene derecho a exactamente un voto por votación.
- **RN-06.1:** Una vez emitido el voto, este es irrevocable para garantizar la certeza jurídica comunitaria.
- **RN-06.2:** La directiva no puede alterar artificialmente los contadores de votos.

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Creación de Encuesta/Votación (RF-35)
- **Ruta:** `POST /api/community/polls`
- **Headers:** `Authorization: Bearer <token_presidente>`
- **Request Body:**
```json
{
  "sectorId": "7a6a31ce-aeab-4274-afd9-a034d856b960",
  "title": "Aprobación de Cuota Extraordinaria para Iluminación LED del Parque",
  "description": "Se somete a votación barrial la contribución única de $10 por familia para adquisición de reflectores solares.",
  "closingDate": "2026-12-20T23:59:59.000Z",
  "options": [
    "A favor de la cuota extraordinaria",
    "En contra de la cuota extraordinaria",
    "Abstención"
  ]
}
```
- **Response Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "pollId": "pol-5566-7788-9900",
    "title": "Aprobación de Cuota Extraordinaria para Iluminación LED del Parque",
    "status": "ABIERTA",
    "totalEligibleVoters": 180,
    "closingDate": "2026-12-20T23:59:59.000Z",
    "options": [
      { "id": "opt-1", "text": "A favor de la cuota extraordinaria" },
      { "id": "opt-2", "text": "En contra de la cuota extraordinaria" },
      { "id": "opt-3", "text": "Abstención" }
    ],
    "createdAt": "2026-11-28T19:00:00.000Z"
  },
  "message": "Consulta comunitaria creada y habilitada para sufragio vecinal."
}
```

### 9.2 Endpoint de Emisión de Voto (RN-06)
- **Ruta:** `POST /api/community/polls/:id/vote`
- **Headers:** `Authorization: Bearer <token_vecino>`
- **Request Body:**
```json
{
  "optionId": "opt-1"
}
```
- **Response Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "pollId": "pol-5566-7788-9900",
    "votedAt": "2026-11-28T19:05:00.000Z",
    "voteReceiptCode": "REC-VOT-98432"
  },
  "message": "Su voto ha sido registrado satisfactoriamente de forma única e irrevocable."
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Tarjeta de consulta con título, tiempo restante y porcentaje de participación global.
2. **Voting Action:** Opciones claras en modo lista con selección de radio button único sin sobrecargas visuales.
3. **Submitting Vote:** Confirmación previa "Esta acción no se puede deshacer" y botón de envío.
4. **Voted State:** Tarjeta en estado "Ya votaste en esta consulta" mostrando barras porcentuales de resultados.
5. **Empty State:** "No hay votaciones activas en este momento".
6. **Error / Duplicate State:** Mensaje descriptivo "Ya se encuentra registrado su sufragio para esta consulta".
7. **Closed / Final Results:** Vista definitiva de resultados con total de sufragantes y opción ganadora destacada.

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `POST /api/community/polls` (`PRESIDENTE`, `DIRECTIVA`)
- `GET /api/community/polls`
- `GET /api/community/polls/:id`
- `POST /api/community/polls/:id/vote` (`VECINO_VERIFICADO`)
- `GET /api/community/polls/:id/results`
- `PATCH /api/community/polls/:id/close`

### 10.2 Modelos Prisma
- **`CommunityPoll`**: `id`, `sectorId`, `createdById`, `title`, `description`, `closingDate`, `status` (`ABIERTA`, `CERRADA`, `ANULADA`), `createdAt`.
- **`PollOption`**: `id`, `pollId`, `text`, `votesCount`.
- **`PollVoteRecord`**: `id`, `pollId`, `userId`, `optionId`, `votedAt`, `receiptCode`, `@@unique([pollId, userId])`.

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Pruebas transaccionales contra base de datos PostgreSQL real validando la restricción de clave única compuesta.
- **Casos Validados:** Registro de voto exitoso; intento concurrente de segundo voto y verificación de excepción de base de datos; bloqueo a cuentas no verificadas; cálculo de resultados porcentuales.
- **Limpieza:** Ejecución en sandbox y retiro de cualquier script temporal.
