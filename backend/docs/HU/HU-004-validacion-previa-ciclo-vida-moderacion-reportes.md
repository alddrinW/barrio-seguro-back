# HU-004: Validación Previa por Directiva, Ciclo de Vida y Moderación de Reportes

## 1. Metadatos
- **Código:** HU-004
- **Módulo:** Módulo 2: Reportes de Incidentes
- **Requerimientos Vinculados:** RF-12, RF-13, RF-17
- **Reglas de Negocio:** RN-01, RN-02, RN-03, RN-12
- **Prioridad:** Alta (Fase 1 y Fase 2)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como Presidente de barrio o miembro de la Directiva comunitaria,
quiero revisar, validar o moderar los reportes de incidentes emitidos por los vecinos antes de su difusión pública (cuando el barrio tenga activa la validación previa), gestionar sus transiciones de estado y agregar actualizaciones operativas,
para evitar la propagación de rumores falsos, mantener a la comunidad informada con datos verídicos y documentar todo el historial de atención.

## 3. Contexto de Negocio Justificado
Uno de los principales problemas de los grupos de mensajería es la difusión descontrolada de información no confirmada (psicosis colectiva, falsos secuestros, rumores). Por ello, el sistema permite que cada barrio configure la validación previa de reportes ordinarios de seguridad y convivencia (RF-17). La Directiva actúa como filtro calificado, verificando la autenticidad antes de notificar masivamente, mientras que las emergencias reales se difunden sin demora (RN-02).

## 4. Precondiciones
- El usuario moderador debe contar con rol `PRESIDENTE` o `DIRECTIVA` del sector en su token JWT.
- El reporte debe existir en la base de datos en estado `RECIBIDO` o `EN_REVISION`.
- Para comentar y actualizar (RF-13), el usuario debe ser un vecino verificado involucrado, la directiva o la autoridad interviniente.

## 5. Flujo Principal (Happy Path)
1. Un vecino emite un reporte ordinario en un barrio con validación previa activa; el reporte queda registrado con `isValidated: false` y estado `RECIBIDO`.
2. El Presidente o Directiva consulta los reportes pendientes en `GET /api/incidents/pending-validation`.
3. El moderador revisa el contenido, confirma que no contiene acusaciones difamatorias y aprueba la publicación mediante `PATCH /api/incidents/:id/validate` enviando `isValidated: true` y notas de validación.
4. El sistema actualiza el estado del reporte a `EN_REVISION` o `DIFUNDIDO`, marca `validatedAt` y despacha el aviso a la comunidad.
5. Conforme avanzan las acciones de auxilio, la directiva actualiza el estado a `ATENDIDO` o `CERRADO` mediante `PATCH /api/incidents/:id/status`, añadiendo una bitácora de actualización inmutable (`IncidentUpdate`).
6. El sistema responde con HTTP 200 OK y notifica al vecino autor sobre el progreso de su reporte.

## 6. Flujos Alternativos y Excepciones
- **FA-01 (Reporte Rechazado por Falsedad o Desinformación):** Si el moderador determina que el reporte es una noticia falsa o broma, envía `PATCH /api/incidents/:id/validate` con `isValidated: false` y `reason: "Falsa alarma comprobada"`. El estado transiciona a `CERRADO` con bandera `isFalseAlarm: true` y se evalúa sanción al usuario emisor (RF-41).
- **FA-02 (Reportes de Emergencia - Exención de Validación RN-02):** Si el reporte ingresó con urgencia `EMERGENCIA`, el sistema omite automáticamente la validación directiva previa y se difunde instantáneamente.
- **FA-03 (Intento de Borrado Físico RN-12):** Cualquier solicitud de eliminación física (`DELETE /api/incidents/:id`) es interceptada por el backend y convertida en un archivado lógico con estado `CERRADO` para preservar la trazabilidad histórica.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Validación y aprobación de reporte comunitario por la Directiva
  Dado que existe un reporte de seguridad con estado "RECIBIDO" y "isValidated: false"
  Y el Presidente del barrio está autenticado
  Cuando el Presidente envía PATCH a "/api/incidents/:id/validate" con "isValidated: true"
  Entonces el sistema responde con código HTTP 200
  Y el reporte queda marcado como validado y visible en el feed público del barrio
  Y se registra el ID del directivo validador en la bitácora.

Escenario: Registro de novedad y transición a atendido
  Dado que un reporte validado está en atención por la brigada barrial
  Cuando la directiva envía PATCH a "/api/incidents/:id/status" con nuevo estado "ATENDIDO"
  Y proporciona el comentario "Alumbrado público reparado por cuadrilla técnica"
  Entonces el sistema responde con HTTP 200
  Y se inserta una entrada en "IncidentUpdate" con la fecha, autor y comentario.

Escenario: Manejo de desestimación por reporte falso
  Dado que un usuario malintencionado reportó un incidente inexistente
  Cuando la Directiva rechaza el reporte marcándolo como "FALSA_ALARMA"
  Entonces el sistema actualiza el estado a "CERRADO"
  Y suma un punto en el contador de advertencias del usuario autor para control sancionatorio.
```

## 8. Reglas de Negocio e Invariantes
- **RN-02:** Las emergencias se difunden de inmediato; los reportes ordinarios de seguridad y convivencia pasan por validación previa si el barrio la tiene activa.
- **RN-12:** Los reportes no se eliminan físicamente: se archivan e historizan.
- **RN-09:** Reportes calificados como falsos incrementan el contador sancionatorio del infractor.

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Validación de Reporte (RF-17)
- **Ruta:** `PATCH /api/incidents/:id/validate`
- **Headers:** `Authorization: Bearer <token_directiva>`
- **Request Body:**
```json
{
  "isValidated": true,
  "validationNotes": "Verificado con líder de manzana 4. Situación real constatada."
}
```
- **Response Exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "incidentId": "a9c3d4e5-1234-5678-9abc-def012345678",
    "status": "EN_REVISION",
    "isValidated": true,
    "validatedBy": "usr-pres-floresta-01",
    "validatedAt": "2026-11-28T18:20:00.000Z"
  },
  "message": "Reporte validado y habilitado para difusión comunitaria."
}
```

### 9.2 Endpoint de Actualización de Estado y Comentarios (RF-12, RF-13)
- **Ruta:** `PATCH /api/incidents/:id/status`
- **Headers:** `Authorization: Bearer <token_autorizado>`
- **Request Body:**
```json
{
  "status": "ATENDIDO",
  "notes": "Personal de mantenimiento completó la colocación de la rejilla de alcantarilla.",
  "officialAction": "SOLUCION_MUNICIPAL"
}
```
- **Response Exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "incidentId": "a9c3d4e5-1234-5678-9abc-def012345678",
    "newStatus": "ATENDIDO",
    "updatedAt": "2026-11-28T18:25:00.000Z",
    "updatesCount": 3
  }
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Listado con pestañas separadas "Por Validar", "En Atención" y "Resueltos".
2. **Reviewing:** Modal limpio para inspección de evidencias fotográficas y georreferencia.
3. **Approving Action:** Transición fluida con botón de confirmación sin cambios bruscos de diseño.
4. **Success Feedback:** Mensaje conciso de aprobación y cierre de modal.
5. **Empty State:** "No hay reportes pendientes de moderación en este momento".
6. **False Alarm Warning:** Cuadro de diálogo de confirmación antes de marcar como falso para prevenir penalizaciones erróneas.
7. **Archived View:** Visualización en modo solo lectura de casos cerrados con su historial de bitácora completo.

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `GET /api/incidents/pending-validation` (`PRESIDENTE`, `DIRECTIVA`)
- `PATCH /api/incidents/:id/validate` (`PRESIDENTE`, `DIRECTIVA`)
- `PATCH /api/incidents/:id/status` (`PRESIDENTE`, `DIRECTIVA`, `AUTORIDAD`)
- `GET /api/incidents/:id/updates` (Historial de cambios)

### 10.2 Modelos Prisma
- **`IncidentAlert`**: campos de validación `isValidated`, `validationNotes`, `validatedById`, `validatedAt`, `isFalseAlarm`.
- **`IncidentUpdate`**: `id`, `incidentId`, `userId`, `previousStatus`, `newStatus`, `comment`, `createdAt`.
- **`Sector`**: campo `requireReportValidation: Boolean @default(true)`.

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Pruebas de integración directa contra base de datos PostgreSQL real.
- **Casos Validados:** Flujo de validación previa bloqueando visibilidad pública hasta aprobación de directiva; transición ordenada de estados (`RECIBIDO` ➡️ `EN_REVISION` ➡️ `ATENDIDO` ➡️ `CERRADO`); generación de registros en `IncidentUpdate`.
- **Limpieza:** Ejecución en test runner sin dejar scripts auxiliares.
