# HU-008: Prevención Comunitaria: Aviso Reservado de Ausencia del Hogar y Vigilancia Selectiva

## 1. Metadatos
- **Código:** HU-008
- **Módulo:** Módulo 5: Prevención y Cuidado Comunitario
- **Requerimientos Vinculados:** RF-28
- **Regla de Negocio:** RN-08
- **Prioridad:** Media-Alta (Fase 2 / Fase 3)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como vecino verificado que se ausentará temporalmente de su domicilio (por vacaciones, viaje laboral o motivo familiar),
quiero registrar en el sistema un aviso preventivo de ausencia temporal de mi casa con fechas de salida y retorno, instrucciones de seguridad y selección explícita de los vecinos de confianza que podrán ver la alerta,
para que mi residencia cuente con vigilancia perimetral comunitaria y rondas de control sin exponer públicamente que mi casa está sola.

## 3. Contexto de Negocio Justificado
El robo a viviendas desocupadas es uno de los delitos más recurrentes cuando los residentes viajan. Si el vecino publica en un grupo abierto que saldrá de viaje, expone su vulnerabilidad a filtraciones. El módulo de Casa Segura / Ausencia Temporal del Hogar garantiza el principio de máxima privacidad (RN-08): la alerta solo se comparte con los vecinos de confianza expresamente seleccionados por el titular y con las autoridades policiales asignadas, quienes pueden asentar bitácoras de rondas de seguridad.

## 4. Precondiciones
- El solicitante debe ser un `VECINO_VERIFICADO` titular de su vivienda en el sector.
- Las fechas de inicio y fin de ausencia deben ser cronológicamente consistentes (fecha de retorno posterior a la fecha de salida).
- Los vecinos de confianza designados deben ser vecinos verificados pertenecientes al mismo sector.

## 5. Flujo Principal (Happy Path)
1. El vecino envía una petición `POST /api/vacant-houses` especificando: `departureDate`, `expectedReturnDate`, `emergencyPhone`, `trustedNeighborIds` (arreglo de IDs de vecinos de confianza), `specialInstructions` (ej. "Luz exterior con temporizador, perro alimentado por familiar a las 18:00").
2. El sistema valida los datos con Zod, verifica que la fecha de salida sea presente o futura y que los vecinos de confianza pertenezcan al mismo sector.
3. El registro se crea en estado `REGISTRADA` o `VIGILANCIA_ACTIVA` y se asocian los permisos de lectura en la tabla intermedia `VacantHouseTrustedNeighbor`.
4. Los vecinos seleccionados reciben una notificación privada indicando el encargo de confianza.
5. Durante el periodo de ausencia, un policía comunitario o directivo acreditado realiza rondas perimetrales y asienta novedades en `POST /api/vacant-houses/:id/inspections`.
6. El titular recibe una actualización en tiempo real confirmando que su vivienda fue inspeccionada sin novedades.
7. Al cumplirse la fecha de retorno o mediante acción del titular en `PATCH /api/vacant-houses/:id/finalize`, el registro pasa a estado `FINALIZADA` y concluye el monitoreo.

## 6. Flujos Alternativos y Excepciones
- **FA-01 (Violación de Regla de Privacidad RN-08):** Si un vecino cualquiera que no figura en la lista de confianza intenta consultar el registro (`GET /api/vacant-houses/:id`), el backend responde estrictamente con HTTP 403 Forbidden o 404 Not Found, impidiendo el rastreo de casas vacías.
- **FA-02 (Retorno Anticipado):** El titular puede concluir la vigilancia en cualquier momento invocando `PATCH /api/vacant-houses/:id/finalize`; el sistema suspende las notificaciones y marca la vivienda como habitada nuevamente.
- **FA-03 (Detección de Novedad Crítica en Ronda):** Si el vigilante detecta una anomalía (cerradura violentada, ventanas abiertas), registra la novedad en la inspección marcando `hasAnomaly: true`; el sistema dispara de inmediato una alerta de emergencia al titular y al contacto telefónico de auxilio.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Registro exitoso de ausencia temporal con vecinos de confianza
  Dado que un vecino verificado registra su ausencia del "2026-12-20" al "2026-12-28"
  Y designa como vecinos de confianza a "usr-vecino-amigo-01" y "usr-vecino-amigo-02"
  Cuando envía la petición POST a "/api/vacant-houses"
  Entonces el sistema responde con código HTTP 201
  Y el estado queda en "VIGILANCIA_ACTIVA"
  Y solo los dos vecinos elegidos y la directiva tienen permiso de consulta.

Escenario: Bloqueo de acceso a usuario no autorizado (RN-08)
  Dado que existe un registro de casa vacía perteneciente a "Familia Morales"
  Cuando un vecino no seleccionado como de confianza intenta consultar el endpoint "/api/vacant-houses/:id"
  Entonces el sistema responde con HTTP 403 Forbidden
  Y no se revela ninguna información sobre la ausencia ni las fechas.

Escenario: Registro de ronda de inspección sin novedades
  Dado que una vivienda se encuentra bajo vigilancia activa
  Cuando el agente policial o directivo envía POST a "/api/vacant-houses/:id/inspections" con novedad "Puertas y ventanas normales"
  Entonces el sistema responde con HTTP 201
  Y el titular de la vivienda recibe la notificación de la inspección.
```

## 8. Reglas de Negocio e Invariantes
- **RN-08:** El aviso de ausencia es visible únicamente para los contactos que el propio vecino seleccione y las autoridades de control.
- **RN-08.1:** Los registros de casas vacías no aparecen en el mapa público ni en el feed general de incidentes.
- **RN-08.2:** El titular puede revocar o cancelar el monitoreo en cualquier momento.

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Registro de Ausencia Temporal (RF-28)
- **Ruta:** `POST /api/vacant-houses`
- **Headers:** `Authorization: Bearer <token_vecino>`
- **Request Body:**
```json
{
  "sectorId": "7a6a31ce-aeab-4274-afd9-a034d856b960",
  "departureDate": "2026-12-24T08:00:00.000Z",
  "expectedReturnDate": "2026-12-30T20:00:00.000Z",
  "emergencyPhone": "+593991234567",
  "trustedNeighborIds": [
    "usr-vecino-amigo-01",
    "usr-vecino-amigo-02"
  ],
  "specialInstructions": "Luces automáticas activadas. Se dejó llave a doña María para regar plantas."
}
```
- **Response Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "vacantHouseId": "vct-9900-1122-3344",
    "status": "VIGILANCIA_ACTIVA",
    "departureDate": "2026-12-24T08:00:00.000Z",
    "expectedReturnDate": "2026-12-30T20:00:00.000Z",
    "trustedNeighborsCount": 2,
    "createdAt": "2026-11-28T18:45:00.000Z"
  },
  "message": "Aviso de ausencia temporal activado. Notificado únicamente a sus vecinos de confianza."
}
```

### 9.2 Endpoint de Registro de Ronda de Vigilancia
- **Ruta:** `POST /api/vacant-houses/:id/inspections`
- **Request Body:**
```json
{
  "inspectionStatus": "NORMAL",
  "notes": "Ronda perimetral realizada a pie. Fachada, cerramiento y garaje cerrados sin novedad.",
  "hasAnomaly": false
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "inspectionId": "insp-4455-6677",
    "inspectedAt": "2026-11-28T18:46:00.000Z",
    "inspectorRole": "AUTORIDAD_POLICIAL"
  }
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Formulario de programación de viaje con selector de fechas y lista de vecinos verificados del sector.
2. **Selecting Trusted Neighbors:** Selector tipo tarjeta limpia con búsqueda por nombre y manzana de residencia.
3. **Active Surveillance:** Pantalla de monitoreo con estado de la vivienda, días restantes y botón "Ya regresé".
4. **Inspection Log View:** Cronología vertical con las rondas policiales/comunitarias efectuadas.
5. **Empty State:** "No tiene solicitudes de vigilancia activas en este momento".
6. **Security Alert State:** Alerta en rojo sobrio si se reportó alguna anomalía en una ronda.
7. **Archived Summary:** Resumen de fechas y número de rondas realizadas al finalizar la ausencia.

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `POST /api/vacant-houses`
- `GET /api/vacant-houses` (Solo registros propios o donde es vecino de confianza)
- `GET /api/vacant-houses/:id`
- `POST /api/vacant-houses/:id/inspections`
- `PATCH /api/vacant-houses/:id/finalize`

### 10.2 Modelos Prisma
- **`VacantHouse`**: `id`, `sectorId`, `userId`, `departureDate`, `expectedReturnDate`, `emergencyContactName`, `emergencyPhone`, `specialInstructions`, `status` (`REGISTRADA`, `VIGILANCIA_ACTIVA`, `FINALIZADA`, `CANCELADA`), `createdAt`.
- **`VacantHouseTrustedNeighbor`**: `id`, `vacantHouseId`, `trustedUserId`, `assignedAt`.
- **`VacantHouseLog`**: `id`, `vacantHouseId`, `officerUserId`, `notes`, `hasAnomaly`, `checkedAt`.

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Pruebas contra PostgreSQL real verificando que un usuario tercero no pueda acceder a registros de casas vacías ajenas.
- **Casos Validados:** Registro de ausencia temporal; asociación de vecinos de confianza; inserción de bitácora de inspección; bloqueo HTTP 403 ante accesos no autorizados.
- **Limpieza:** Sin scripts de pruebas residuales.
