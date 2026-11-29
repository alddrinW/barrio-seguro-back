# HU-002: Autenticación, Gobernanza de Roles, Invitaciones y Traspaso de Presidencia

## 1. Metadatos
- **Código:** HU-002
- **Módulo:** Módulo 1: Registro, Verificación y Acceso
- **Requerimientos Vinculados:** RF-03, RF-05, RF-06, RF-07
- **Prioridad:** Alta (Crítica para Seguridad y Gobernanza)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como Presidente titular o Superadministrador de Barrio Seguro,
quiero autenticarme de forma segura, gestionar roles y permisos, emitir códigos de invitación y formalizar el traspaso de la presidencia barrial a un nuevo líder conservando el historial institucional,
para asegurar la continuidad operativa de la comunidad sin pérdida de datos históricos ni usurpación de funciones.

## 3. Contexto de Negocio Justificado
Las dirigencias barriales tienen periodos de mandato legal definidos (generalmente de 1 a 2 años). En los esquemas informales, cuando un presidente deja el cargo, se pierden accesos, se crean nuevos grupos o se extravían los historiales de incidentes y gestiones municipales. En Barrio Seguro, el barrio es una entidad persistente; la presidencia es un rol institucional transferible que mantiene inalterables los reportes, convenios interbarriales y bitácoras anteriores.

## 4. Precondiciones
- El usuario solicitante del traspaso debe ser el `PRESIDENTE` titular activo del barrio o el `SUPERADMIN`.
- El nuevo presidente propuesto debe ser un vecino con estado `VERIFICADO` perteneciente al mismo barrio.
- Para la emisión de invitaciones (RF-06), el usuario debe ser Presidente o Directiva.

## 5. Flujo Principal (Happy Path)
1. El usuario envía sus credenciales (email y password) a `POST /api/auth/login`.
2. El sistema valida las credenciales contra la BD PostgreSQL con bcryptjs, verifica que la cuenta no esté suspendida o bloqueada, y emite un token JWT con tiempo de expiración (24h) conteniendo `userId`, `role`, `sectorId` y `verificationStatus`.
3. Al finalizar un periodo directivo, el Presidente titular autenticado envía una petición a `POST /api/sectors/:id/transfer-presidency` indicando el `newPresidentUserId` y el acta o motivo de traspaso.
4. El sistema inicia una transacción atómica:
   - Modifica el rol del nuevo usuario a `PRESIDENTE`.
   - Modifica el rol del presidente anterior a `DIRECTIVA` o `VECINO_VERIFICADO`.
   - Crea un registro inmutable en `PresidencyTransferHistory` con fechas, firmas y acta digital.
   - Genera una entrada crítica en `AuditLog`.
5. El sistema responde con HTTP 200 OK y despacha notificaciones formales a todo el barrio y a los barrios vecinos vinculados informando la sucesión directiva.

## 6. Flujos Alternativos y Excepciones
- **FA-01 (Credenciales Erróneas):** Si la contraseña o email no coinciden, se retorna HTTP 401 Unauthorized con mensaje genérico para mitigar enumeración de cuentas.
- **FA-02 (Usuario Suspendido o Bloqueado RF-41):** Si el usuario tiene sanciones activas, el login es rechazado con HTTP 403 Forbidden y detalle de la suspensión.
- **FA-03 (Candidato a Presidente no Verificado):** Si el usuario designado para asumir la presidencia no está en estado `VERIFICADO`, la transacción se cancela con HTTP 422 Unprocessable Entity.
- **FA-04 (Registro de Colaborador Externo RF-07):** El endpoint `POST /api/auth/register-collaborator` permite afiliar a un no residente asignando el rol `COLABORADOR_EXTERNO` con permisos restringidos de solo lectura de avisos públicos.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Inicio de sesión exitoso con emisión de JWT
  Dado que un usuario registrado y verificado envía su email y contraseña correctos
  Cuando procesa la petición POST a "/api/auth/login"
  Entonces el sistema responde con código HTTP 200
  Y la respuesta incluye un token JWT válido con el rol y claims territoriales.

Escenario: Traspaso legal de presidencia barrial
  Dado que el Presidente titular de "Sector La Floresta" decide delegar su cargo
  Y el vecino sucesor con ID "usr-sucesor-01" es un vecino verificado del sector
  Cuando el Presidente envía POST a "/api/sectors/:id/transfer-presidency" con los datos de traspaso
  Entonces el sistema responde con código HTTP 200
  Y el nuevo usuario asume el rol "PRESIDENTE"
  Y el usuario saliente pasa a rol "DIRECTIVA"
  Y se registra el evento en la tabla "PresidencyTransferHistory" conservando todo el historial previo.

Escenario: Rechazo de traspaso a usuario externo o no verificado
  Dado que un Presidente intenta transferir su cargo a un usuario con estado "PENDIENTE_VERIFICACION"
  Cuando envía la solicitud de traspaso
  Entonces el sistema aborta la transacción con código HTTP 422
  Y el Presidente titular no es modificado.
```

## 8. Reglas de Negocio e Invariantes
- **RN-07:** Cada barrio tiene exactamente un presidente titular; todo traspaso queda asentado en la bitácora inmutable.
- **RN-03.1:** El token JWT debe expirar en 24 horas y renovarse mediante mecanismos seguros.
- **RN-07.1:** Los colaboradores externos jamás pueden poseer roles directivos ni votar en asambleas (RF-07).

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Traspaso de Presidencia
- **Ruta:** `POST /api/sectors/:id/transfer-presidency`
- **Headers:** `Authorization: Bearer <token_presidente_actual>`
- **Request Body:**
```json
{
  "newPresidentUserId": "f8a2c1d0-9988-4433-2211-abcdef123456",
  "reason": "Elección barrial ordinaria periodo 2026-2028 según Acta 04",
  "documentUrl": "https://storage.barrioseguro.ec/actas/eleccion-floresta-2026.pdf"
}
```
- **Response Exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "sectorId": "7a6a31ce-aeab-4274-afd9-a034d856b960",
    "previousPresident": {
      "id": "usr-pres-antiguo",
      "newRole": "DIRECTIVA"
    },
    "newPresident": {
      "id": "f8a2c1d0-9988-4433-2211-abcdef123456",
      "newRole": "PRESIDENTE"
    },
    "transferredAt": "2026-11-28T18:10:00.000Z"
  },
  "message": "Traspaso de presidencia ejecutado exitosamente con respaldo histórico."
}
```

### 9.2 Endpoint de Generación de Invitación (RF-06)
- **Ruta:** `POST /api/sectors/:id/invitations`
- **Request Body:**
```json
{
  "maxUses": 50,
  "expiresInDays": 7,
  "targetRole": "VECINO_VERIFICADO"
}
```
- **Response Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "inviteCode": "INV-FLOR-9872",
    "inviteUrl": "https://app.barrioseguro.ec/join?code=INV-FLOR-9872",
    "expiresAt": "2026-12-05T18:10:00.000Z"
  }
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Formulario de inicio de sesión sobrio en fondo blanco puro sin logos pesados.
2. **Loading:** Spinner discreto de alta tasa de cuadros (120fps) en el botón de acción principal.
3. **Success:** Transición sin layout shift hacia el dashboard según el rol retornado en el token.
4. **Empty State:** Panel de historial de traspasos sin traspasos previos muestra "Presidencia fundacional activa".
5. **Pending Transfer:** Modal de confirmación con doble verificación para traspaso de cargo institucional.
6. **Error State:** Alerta inline con fondo tenue ante fallo de autenticación o credenciales revocadas.
7. **Access Forbidden:** Pantalla limpia notificando suspensión de cuenta y tiempo restante de sanción.

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `POST /api/auth/login`
- `GET /api/auth/profile`
- `POST /api/auth/register-collaborator` (RF-07)
- `POST /api/sectors/:id/transfer-presidency` (RF-05)
- `POST /api/sectors/:id/invitations` (RF-06)

### 10.2 Modelos Prisma
- **`User`**: roles `SUPERADMIN`, `PRESIDENTE`, `DIRECTIVA`, `VECINO_VERIFICADO`, `COLABORADOR_EXTERNO`, `AUTORIDAD`.
- **`PresidencyTransferHistory`**: `id`, `sectorId`, `previousPresidentId`, `newPresidentId`, `reason`, `documentUrl`, `createdAt`.
- **`SectorInvitation`**: `id`, `sectorId`, `code`, `maxUses`, `usedCount`, `expiresAt`, `isActive`.

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Pruebas E2E en TypeScript con PostgreSQL real.
- **Casos Validados:** Autenticación por roles con verificación de expiración de token; transferencia de presidencia en transacción atómica; registro de colaborador externo con verificación de restricciones de rol en endpoints protegidos.
- **Limpieza:** Sin scripts de pruebas huérfanos tras la ejecución de la suite.
