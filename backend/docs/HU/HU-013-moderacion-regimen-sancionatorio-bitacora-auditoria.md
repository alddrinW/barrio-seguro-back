# HU-013: Moderación Directiva, Régimen Sancionatorio de Usuarios y Bitácora de Auditoría

## 1. Metadatos
- **Código:** HU-013
- **Módulo:** Módulo 7: Administración y Estadísticas
- **Requerimientos Vinculados:** RF-38, RF-40, RF-41
- **Reglas de Negocio:** RN-09, RN-12
- **Prioridad:** Alta (Fase 1 y Fase 2)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como Presidente de barrio o Administrador del sistema,
quiero disponer de una consola de moderación integral para supervisar usuarios, reportes y grupos, aplicar un régimen sancionatorio gradual (advertencia formal, suspensión temporal o bloqueo definitivo) a usuarios que emitan falsas alarmas o noticias falsas, y consultar una bitácora inmutable de auditoría,
para mantener la disciplina comunitaria, erradicar el troleo o la desinformación y asegurar la transparencia institucional.

## 3. Contexto de Negocio Justificado
El mayor peligro para la credibilidad de una red de seguridad barrial son los usuarios que emiten falsas alarmas, publican rumores malintencionados o cometen faltas de respeto contra la directiva u otros vecinos. Sin consecuencias reales, estos comportamientos destruyen la participación colectiva. El backend de Barrio Seguro establece un régimen disciplinario progresivo (RN-09): la directiva puede emitir advertencias formales tipificadas; al acumular 2 advertencias, el sistema suspende automáticamente la cuenta por un periodo determinado (ej. 15 días) y, ante reincidencia grave, bloquea el acceso definitivamente, registrando cada paso en la bitácora inmutable de auditoría (RF-40).

## 4. Precondiciones
- El usuario moderador debe poseer el rol `PRESIDENTE` o `SUPERADMIN` con token JWT válido.
- La sanción debe incluir motivo documentado y pruebas o reporte de referencia.
- La bitácora de auditoría no puede ser modificada ni purgada por ningún usuario (inmutable por diseño, RN-12).

## 5. Flujo Principal (Happy Path)
1. El Presidente barrial ingresa al panel de moderación en `GET /api/admin/moderation-dashboard` para revisar reportes marcados como falsos o usuarios señalados.
2. Tras constatar que un vecino emitió una alerta deliberadamente falsa, el Presidente envía una petición a `POST /api/admin/users/:id/sanctions` con: `sanctionType` (`ADVERTENCIA`, `SUSPENSION_TEMPORAL`, `BLOQUEO_DEFINITIVO`), `reason`, `durationDays` (si aplica suspensión) e `incidentId` de referencia.
3. El backend procesa la sanción en una transacción atómica:
   - Incrementa el campo `warningCount` del usuario infractor.
   - Si el tipo es `ADVERTENCIA`, actualiza el historial disciplinario y notifica al usuario con el aviso legal.
   - Si el tipo es `SUSPENSION_TEMPORAL`, actualiza el estado de la cuenta a `SUSPENDIDO` y calcula `suspendedUntil = now() + durationDays`.
   - Si el tipo es `BLOQUEO_DEFINITIVO` (o si `warningCount >= 3`), transiciona el estado a `BLOQUEADO` e invalida todos sus tokens JWT activos.
4. El sistema registra obligatoriamente la acción en la tabla `AuditLog` con: `userId`, `action: "APLICACION_SANCION"`, `targetEntityId`, `payloadSnapshot` e IP/User-Agent del moderador (RF-40).
5. El sistema responde con HTTP 201 Created y notifica al infractor por correo electrónico y SMS sobre la sanción aplicada.

## 6. Flujos Alternativos y Excepciones
- **FA-01 (Intento de Login de Usuario Suspendido):** Cuando un usuario sancionado intenta ingresar con sus credenciales válidas, el endpoint `/api/auth/login` detecta la suspensión activa y responde con HTTP 403 Forbidden: "Su cuenta se encuentra suspendida temporalmente hasta el DD/MM/AAAA por difusión de información falsa".
- **FA-02 (Levantamiento de Sanción / Rehabilitación):** El Presidente puede condonar una sanción tras acuerdo conciliatorio mediante `DELETE /api/admin/users/:id/sanctions/:sanctionId`; la cuenta vuelve a estado `VERIFICADO`, pero el registro histórico de la sanción y la auditoría permanecen intactos.
- **FA-03 (Auditoría Global RF-40):** El Superadmin puede consultar la bitácora inmutable en `GET /api/admin/audit-logs` con filtros por sector, tipo de acción y rango de fechas.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Aplicación de advertencia formal por reporte falso
  Dado que un usuario emitió un reporte categorizado como falsa alarma
  Cuando el Presidente aplica una sanción de tipo "ADVERTENCIA"
  Entonces el sistema responde con código HTTP 201
  Y el contador "warningCount" del usuario infractor se incrementa en 1
  Y se genera una entrada en "AuditLog".

Escenario: Suspensión temporal automática por reincidencia (RN-09)
  Dado que un usuario acumula 2 advertencias previas
  Cuando el Presidente le aplica una nueva sanción de "SUSPENSION_TEMPORAL" por 15 días
  Entonces el estado del usuario cambia a "SUSPENDIDO"
  Y sus intentos de inicio de sesión son rechazados con código HTTP 403
  Y se le informa la fecha exacta de rehabilitación.

Escenario: Inmutabilidad de la bitácora de auditoría (RN-12)
  Dado que se registra una sanción en la tabla "AuditLog"
  Cuando cualquier usuario o rol intenta invocar un endpoint de borrado de auditoría
  Entonces el backend responde con código HTTP 405 Method Not Allowed
  Y ningún registro de auditoría es eliminado.
```

## 8. Reglas de Negocio e Invariantes
- **RN-09:** Los reportes falsos reiterados generan advertencia y, posteriormente, suspensión del usuario.
- **RN-12:** Los registros de auditoría y sanciones no se eliminan físicamente; permanecen como historial permanente.
- **RN-41.1:** Un usuario suspendido no puede emitir reportes, interactuar en chats ni votar en asambleas.

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Aplicación de Sanción (RF-41)
- **Ruta:** `POST /api/admin/users/:id/sanctions`
- **Headers:** `Authorization: Bearer <token_presidente>`
- **Request Body:**
```json
{
  "sanctionType": "SUSPENSION_TEMPORAL",
  "reason": "Reincidencia en difusión de falsas alarmas de asaltos no ocurridos (Reporte ALR-2026-0044).",
  "durationDays": 15,
  "incidentId": "a9c3d4e5-1234-5678-9abc-def012345678"
}
```
- **Response Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "sanctionId": "snc-7788-9900-1122",
    "userId": "c1f7b9e2-3a4b-4c5d-8e9f-0a1b2c3d4e5f",
    "sanctionType": "SUSPENSION_TEMPORAL",
    "newVerificationStatus": "SUSPENDIDO",
    "warningCount": 2,
    "suspendedUntil": "2026-12-13T19:20:00.000Z",
    "appliedBy": "usr-pres-floresta-01",
    "createdAt": "2026-11-28T19:20:00.000Z"
  },
  "message": "Sanción aplicada exitosamente. Usuario suspendido por 15 días con registro en auditoría."
}
```

### 9.2 Endpoint de Consulta de Bitácora de Auditoría (RF-40)
- **Ruta:** `GET /api/admin/audit-logs?sectorId=:id&action=APLICACION_SANCION`
- **Headers:** `Authorization: Bearer <token_admin>`
- **Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "aud-1234-5678",
      "action": "APLICACION_SANCION",
      "performedBy": "usr-pres-floresta-01",
      "targetEntity": "User",
      "targetId": "c1f7b9e2-3a4b-4c5d-8e9f-0a1b2c3d4e5f",
      "details": {
        "sanctionType": "SUSPENSION_TEMPORAL",
        "durationDays": 15,
        "reason": "Reincidencia en difusión de falsas alarmas"
      },
      "timestamp": "2026-11-28T19:20:00.000Z"
    }
  ]
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Padrón de usuarios barriales con indicador visual de estado de cuenta.
2. **Sanction Modal:** Interfaz limpia para tipificar la sanción con selector de días y campo de justificación.
3. **Confirming Penalty:** Advertencia de doble paso indicando las consecuencias sobre la cuenta del usuario.
4. **Sanction Applied Feedback:** Notificación de éxito y actualización inmediata de la tabla de usuarios.
5. **Suspended User View:** Alerta en el perfil del usuario sancionado mostrando fecha exacta de fin de penalización.
6. **Audit Log Table:** Tabla sobria de solo lectura con filtros por fecha y exportación de bitácora.
7. **Banned Account View:** Pantalla de acceso denegado definitivo por expulsión de la comunidad.

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `GET /api/admin/moderation-dashboard`
- `POST /api/admin/users/:id/sanctions`
- `DELETE /api/admin/users/:id/sanctions/:sanctionId`
- `GET /api/admin/audit-logs` (RF-40)

### 10.2 Modelos Prisma
- **`User`**: campos `warningCount` (`Int @default(0)`), `suspendedUntil` (`DateTime?`), `verificationStatus` (`PENDIENTE_VERIFICACION`, `VERIFICADO`, `RECHAZADO`, `SUSPENDIDO`, `BLOQUEADO`).
- **`UserSanction`**: `id`, `userId`, `appliedById`, `sanctionType` (`ADVERTENCIA`, `SUSPENSION_TEMPORAL`, `BLOQUEO_DEFINITIVO`), `reason`, `durationDays`, `incidentId`, `createdAt`, `isActive`.
- **`AuditLog`**: `id`, `sectorId`, `userId`, `action`, `targetEntity`, `targetId`, `payload`, `ipAddress`, `userAgent`, `createdAt`.

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Pruebas contra PostgreSQL real validando la actualización de estados de usuario y el bloqueo en rutas protegidas.
- **Casos Validados:** Aplicación de sanción disciplinaria; incremento de `warningCount`; verificación de rechazo de login a usuarios suspendidos; persistencia inmutable en `AuditLog`.
- **Limpieza:** Ejecución en sandbox y retiro de cualquier script temporal.
