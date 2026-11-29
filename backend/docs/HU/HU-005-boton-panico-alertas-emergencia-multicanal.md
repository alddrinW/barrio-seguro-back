# HU-005: Botón de Pánico, Alertas de Emergencia y Notificaciones Multicanal

## 1. Metadatos
- **Código:** HU-005
- **Módulo:** Módulo 3: Alertas y Notificaciones
- **Requerimientos Vinculados:** RF-18, RF-19, RF-20, RF-21, RF-22
- **Reglas de Negocio:** RN-02, RN-10
- **Requerimientos No Funcionales:** RNF-06, RNF-07
- **Prioridad:** Alta (Crítica de Seguridad Vital)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como vecino verificado en situación de peligro inminente o testigo de un delito flagrante,
quiero accionar un botón de alerta de emergencia desde la aplicación móvil que notifique de inmediato a mis vecinos cercanos y a la directiva por múltiples canales (Push, SMS y Correo), confirme la recepción y escale a contactos de auxilio si no hay respuesta,
para recibir auxilio comunitario inmediato y articular a las autoridades competentes.

## 3. Contexto de Negocio Justificado
Ante un robo en proceso, asalto, incendio o emergencia médica crítica, los segundos son determinantes. Redactar un mensaje de texto en un chat toma demasiado tiempo y puede pasar desapercibido entre cientos de mensajes ordinarios. El botón de pánico dispara una alerta sonora y visual prioritaria geolocalizada a los residentes situados en un radio cercano (cálculo Haversine) y monitorea el acuse de recibo de los vecinos, recordando siempre al usuario comunicarse al 911 (RN-10).

## 4. Precondiciones
- El emisor debe ser un `VECINO_VERIFICADO` con geolocalización activa en su dispositivo.
- El usuario no debe estar en estado sancionado o bloqueado.
- La plataforma de despacho multicanal debe estar configurada en el servidor.

## 5. Flujo Principal (Happy Path)
1. El vecino presiona y sostiene el botón de pánico en la app móvil, enviando una petición de alta prioridad a `POST /api/emergencies/panic-trigger` con coordenadas GPS y tipo de emergencia (`DELITO_EN_CURSO`, `EMERGENCIA_MEDICA`, `INCENDIO`, `OTRO`).
2. El backend procesa la solicitud de forma inmediata (< 100ms), omite cualquier cola de validación directiva previa (RN-02) y crea el registro `EmergencyAlert`.
3. El motor geoespacial calcula los usuarios verificados activos en el cuadrante o radio de proximidad configurado (ej. 500 metros) y a la Directiva del sector.
4. Se despacha en paralelo el lote de notificaciones prioritarias:
   - Notificación Push de alta prioridad que genera sonido distintivo de alarma.
   - Envío de SMS a los líderes barriales y contactos de respaldo (RF-18).
   - Correo electrónico con enlace directo a la ubicación del incidente.
5. El sistema inicia un temporizador de confirmación de lectura (RF-21). Conforme los vecinos abren la alerta en sus dispositivos, se envía un acuse a `POST /api/emergencies/:id/confirm-read`.
6. El backend retorna HTTP 201 Created al emisor con la lista de vecinos alertados en tiempo real y recordatorio de llamada al 911 (RN-10).

## 6. Flujos Alternativos y Excepciones
- **FA-01 (Sin Confirmación de Lectura - Escalamiento RF-21):** Si transcurridos 60 segundos ningún vecino cercano ha abierto la notificación, el backend escala automáticamente la alerta a cuadrantes contiguos, al Presidente barrial y al cuadrante policial asignado vía SMS prioritario.
- **FA-02 (Conectividad Móvil Débil / Inestable RNF-08):** Si falla el canal de datos móviles (Push), el backend procesa la alerta recibida vía pasarela SMS entrante o la reintenta inmediatamente al detectar handshake HTTP.
- **FA-03 (Filtro por Preferencias del Usuario RF-22):** Los vecinos que hayan configurado silenciar ciertas alertas no críticas en su perfil (`/api/users/notification-preferences`) siempre recibirán obligatoriamente las alertas de tipo `EMERGENCIA` por razones de seguridad colectiva.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Activación de botón de pánico y notificación perimetral en menos de 10 segundos
  Dado que un vecino verificado presiona el botón de emergencia en coordenadas (-0.2104, -78.4891)
  Cuando la petición POST a "/api/emergencies/panic-trigger" es procesada
  Entonces el sistema responde con código HTTP 201
  Y el 95% de los vecinos a menos de 500 metros reciben la notificación Push en menos de 10 segundos
  Y el cuerpo de la alerta incluye la ubicación en tiempo real y la advertencia oficial de llamar al 911.

Escenario: Registro de confirmación de lectura de alerta de emergencia
  Dado que se emitió una alerta de emergencia con ID "emg-9988"
  Cuando un vecino receptor abre la notificación en su móvil y despacha "POST /api/emergencies/emg-9988/confirm-read"
  Entonces el sistema responde con HTTP 200
  Y queda registrado el acuse de lectura con la marca de tiempo exacta.

Escenario: Escalamiento automático por falta de respuesta comunitaria
  Dado que una alerta de emergencia no registra confirmaciones de lectura durante 60 segundos
  Cuando el cron de monitoreo evalúa la alerta
  Entonces el sistema despacha mensajes de escalamiento a la directiva general y al cuadrante policial.
```

## 8. Reglas de Negocio e Invariantes
- **RN-02:** Las emergencias se difunden de inmediato a vecinos cercanos y directiva sin requerir validación previa.
- **RN-10:** El sistema no reemplaza a los servicios de emergencia del Estado; en emergencias graves instruye contactar de inmediato al 911 / Policía.
- **RNF-07:** Tasa de entrega de alertas en menos de 10 segundos al 95% de los destinatarios.

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Activación de Emergencia (RF-19)
- **Ruta:** `POST /api/emergencies/panic-trigger`
- **Headers:** `Authorization: Bearer <token_vecino>`
- **Request Body:**
```json
{
  "latitude": -0.2104,
  "longitude": -78.4891,
  "emergencyType": "DELITO_EN_CURSO",
  "detail": "Sujetos forzando cerradura en vivienda frente al parque"
}
```
- **Response Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "emergencyId": "e1f2a3b4-5678-90ab-cdef-1234567890ab",
    "emergencyCode": "EMG-2026-0012",
    "status": "DISPARADA",
    "dispatchedAt": "2026-11-28T18:30:00.000Z",
    "notifiedNeighborsCount": 18,
    "escalationSecondsRemaining": 60,
    "officialHotlineWarning": "AVISO OFICIAL: Si su vida corre peligro, llame de inmediato al 911 o a la UPC más cercana (Tlf: 02-2234-567)."
  },
  "message": "Alerta de pánico activada. Notificando a vecinos en radio de 500m y directiva."
}
```

### 9.2 Endpoint de Confirmación de Lectura (RF-21)
- **Ruta:** `POST /api/emergencies/:id/confirm-read`
- **Response Exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "emergencyId": "e1f2a3b4-5678-90ab-cdef-1234567890ab",
    "confirmedAt": "2026-11-28T18:30:05.000Z"
  }
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Botón circular prominente y accesible con feedback táctil (háptico).
2. **Holding Trigger:** Indicador de presión sostenida (1.5 segundos) con animación concéntrica para evitar disparos accidentales.
3. **Dispatching:** Estado activo con pantalla de alto contraste informando envío de señal.
4. **Active Alarm View:** Mapa en vivo mostrando la ubicación de la emergencia y cantidad de vecinos que han confirmado lectura.
5. **Call Emergency Action:** Botón directo y destacado para llamada telefónica inmediata al 911.
6. **Escalated View:** Indicador de que la alerta ha escalado a patrullaje policial por falta de confirmación local.
7. **Resolved / Deactivated:** Resumen de cierre de la contingencia con reporte final.

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `POST /api/emergencies/panic-trigger`
- `POST /api/emergencies/:id/confirm-read`
- `GET /api/emergencies/active`
- `PATCH /api/emergencies/:id/resolve`
- `GET /api/users/notification-preferences`
- `PUT /api/users/notification-preferences`

### 10.2 Modelos Prisma
- **`EmergencyAlert`**: `id`, `emergencyCode`, `sectorId`, `userId`, `latitude`, `longitude`, `emergencyType`, `detail`, `status` (`DISPARADA`, `EN_ATENCION`, `ESCALADA`, `RESUELTA`, `CANCELADA`), `dispatchedAt`, `resolvedAt`.
- **`EmergencyConfirmation`**: `id`, `emergencyId`, `userId`, `readAt`.
- **`UserNotificationConfig`**: `id`, `userId`, `pushEnabled`, `smsEnabled`, `emailEnabled`, `categoriesSubscribed` (Json array).

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Pruebas de integración sobre PostgreSQL real validando latencia de inserción y cálculo espacial Haversine de vecinos perimetrales.
- **Casos Validados:** Creación de alerta de pánico; cálculo de usuarios receptores en radio de 500m; registro de acuse en `EmergencyConfirmation`; verificación de no omisión por reglas de negocio.
- **Limpieza:** Ejecución automatizada y eliminación obligatoria de scripts auxiliares.
