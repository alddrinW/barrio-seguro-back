# HU-001: Registro de Vecinos, Verificación de Pertenencia y Gestión Territorial

## 1. Metadatos
- **Código:** HU-001
- **Módulo:** Módulo 1: Registro, Verificación y Acceso
- **Requerimientos Vinculados:** RF-01, RF-02, RF-04, RF-06
- **Prioridad:** Alta (Crítica para Fase 1)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como vecino o nuevo residente de un barrio,
quiero registrar mis datos personales, de contacto y mi ubicación residencial en un sector barrial y solicitar mi verificación de pertenencia,
para que el Presidente o la Directiva de mi comunidad autoricen mi ingreso formal y pueda participar plenamente en la seguridad y decisiones del barrio.

## 3. Contexto de Negocio Justificado
Los sistemas comunitarios tradicionales fracasan porque cualquier persona ajena o malintencionada puede ingresar a grupos de mensajería, filtrando datos privados o emitiendo alertas falsas. Para salvaguardar la confianza comunitaria y respetar la capacidad operativa (200 a 250 familias por sector), cada residente debe asociarse a un sector delimitado y pasar por un flujo de aprobación formal a cargo de la dirigencia barrial.

## 4. Precondiciones
- El sector o barrio debe existir previamente en el sistema con delimitación geográfica y capacidad disponible (< capacidad máxima de familias).
- La cédula de identidad/DNI y el correo electrónico no deben estar registrados previamente en la base de datos.
- Para la aprobación, el solicitante de revisión debe contar con rol `PRESIDENTE` o `DIRECTIVA` del sector en un token JWT válido.

## 5. Flujo Principal (Happy Path)
1. El ciudadano envía una solicitud de registro a `POST /api/users/register-resident` con nombres, apellidos, cédula, correo, teléfono, dirección, unidad familiar y el `sectorId`.
2. El sistema valida los datos con el esquema Zod, verifica que la capacidad máxima del sector no esté saturada y genera el hash de la contraseña con bcrypt (coste 10).
3. El sistema crea el registro con rol `VECINO_VERIFICADO` pero con estado `verificationStatus: "PENDIENTE_VERIFICACION"` y emite un evento de auditoría.
4. El Presidente o miembro de la Directiva consulta la lista de solicitudes pendientes en `GET /api/users/pending-verifications`.
5. La autoridad barrial envía una solicitud a `PATCH /api/users/:id/verify` con la decisión `APROBADO`.
6. El sistema actualiza el estado a `VERIFICADO`, habilita el acceso pleno a reportes y votaciones, y despacha una notificación de bienvenida al vecino vía correo y push.

## 6. Flujos Alternativos y Excepciones
- **FA-01 (Cédula o Email Duplicado):** Si la cédula o correo ya existen en el sistema, el backend rechaza la petición con código HTTP 409 Conflict.
- **FA-02 (Sector Saturado / Límite de Capacidad):** Si el sector alcanzó su tope de familias (250 familias), el backend retorna HTTP 422 Unprocessable Entity indicando que el sector ha completado su cuota censal.
- **FA-03 (Rechazo de Solicitud de Verificación):** Si la directiva constata que el solicitante no habita en el sector, envía `PATCH /api/users/:id/verify` con estado `RECHAZADO` y motivo obligatorio; el usuario queda inhabilitado con HTTP 200 y registro en auditoría.
- **FA-04 (Registro Mediante Enlace/Código de Invitación RF-06):** Si el registro incluye un `inviteCode`, el backend valida la vigencia del token de invitación y asocia automáticamente el `sectorId` emisor.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Registro exitoso de vecino en estado pendiente de verificación
  Dado que existe un sector activo con ID "sec-floresta-01" con cupo disponible
  Y el ciudadano proporciona cédula "1712345678" y correo "nuevo.vecino@gmail.com" no registrados
  Cuando el cliente envía una petición POST a "/api/users/register-resident" con los datos residenciales
  Entonces el sistema responde con código HTTP 201 Created
  Y el usuario queda persistido con estado "PENDIENTE_VERIFICACION"
  Y no puede publicar incidentes ni emitir votos mientras permanezca en dicho estado.

Escenario: Aprobación formal de pertenencia por el Presidente barrial
  Dado que un usuario con ID "usr-vecino-99" está en estado "PENDIENTE_VERIFICACION"
  Y el Presidente del barrio está autenticado con token JWT válido
  Cuando el Presidente envía una petición PATCH a "/api/users/usr-vecino-99/verify" con estado "APROBADO"
  Entonces el sistema responde con código HTTP 200 OK
  Y el estado del vecino se actualiza a "VERIFICADO"
  Y se genera una entrada en la bitácora de auditoría con el ID del Presidente aprobador.

Escenario: Rechazo de solicitud de ingreso por datos falsos
  Dado que un solicitante envió un registro con dirección no perteneciente al sector
  Cuando la Directiva barrial envía PATCH a "/api/users/:id/verify" con estado "RECHAZADO" y motivo "No reside en manzana indicada"
  Entonces el sistema responde con HTTP 200 OK
  Y el usuario no obtiene acceso a los canales comunitarios del barrio.
```

## 8. Reglas de Negocio e Invariantes
- **RN-01:** Solo vecinos verificados (`verificationStatus == "VERIFICADO"`) pueden publicar reportes visibles para el barrio y emitir votos en encuestas.
- **RN-01.1:** La cédula de identidad es obligatoria y única en todo el sistema.
- **RN-01.2:** Cada sector restringe la cantidad de familias registradas entre 200 y 250 unidades para garantizar cohesión organizativa.

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Registro de Residente
- **Ruta:** `POST /api/users/register-resident`
- **Request Body (JSON):**
```json
{
  "sectorId": "7a6a31ce-aeab-4274-afd9-a034d856b960",
  "nationalId": "1724567890",
  "email": "carlos.mendoza@comunidad.ec",
  "password": "Password123!",
  "firstName": "Carlos",
  "lastName": "Mendoza",
  "phone": "+593998765432",
  "address": "Calle Madrid 450 y Toledo, Manzana 4, Casa 12",
  "familyUnitCode": "FAM-FLOR-008",
  "inviteCode": "INV-FLOR-2026"
}
```
- **Response Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "c1f7b9e2-3a4b-4c5d-8e9f-0a1b2c3d4e5f",
    "email": "carlos.mendoza@comunidad.ec",
    "fullName": "Carlos Mendoza",
    "verificationStatus": "PENDIENTE_VERIFICACION",
    "role": "VECINO_VERIFICADO",
    "sectorName": "Sector La Floresta - Centro Norte",
    "createdAt": "2026-11-28T18:00:00.000Z"
  },
  "message": "Registro completado. Su solicitud de pertenencia está pendiente de aprobación por la directiva."
}
```

### 9.2 Endpoint de Aprobación/Rechazo de Verificación
- **Ruta:** `PATCH /api/users/:id/verify`
- **Headers:** `Authorization: Bearer <token_presidente_o_directiva>`
- **Request Body:**
```json
{
  "status": "VERIFICADO",
  "notes": "Comprobante de predio verificado en sesión de directiva"
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "userId": "c1f7b9e2-3a4b-4c5d-8e9f-0a1b2c3d4e5f",
    "verificationStatus": "VERIFICADO",
    "verifiedBy": "usr-pres-floresta-01",
    "verifiedAt": "2026-11-28T18:05:00.000Z"
  },
  "message": "Pertenencia vecinal aprobada satisfactoriamente."
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Formulario limpio con selector de barrio y campo de código de invitación.
2. **Loading:** Animación suave sin parpadeo (120fps) mientras se valida la capacidad del sector y unicidad de cédula.
3. **Success:** Mensaje claro de confirmación indicando que la solicitud está en bandeja de revisión de la directiva.
4. **Empty State:** Lista de verificaciones pendientes vacía con leyenda "No existen solicitudes pendientes por revisar".
5. **Pending Review:** Tarjeta para el vecino con estado "En revisión por la directiva barrial" y badge de espera sobrio.
6. **Error State:** Alertas específicas por cédula duplicada (409) o sector saturado (422) con borde rojo tenue y texto de ayuda.
7. **Rejected State:** Notificación privada informando el motivo del rechazo y canal de contacto presencial con la directiva.

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `POST /api/users/register-resident` (Público con validación de cupo)
- `GET /api/users/pending-verifications` (`PRESIDENTE`, `DIRECTIVA`)
- `PATCH /api/users/:id/verify` (`PRESIDENTE`, `DIRECTIVA`)
- `GET /api/sectors/:id/stats` (Capacidad y cupo disponible)

### 10.2 Modelos Prisma
- **`User`**: campos `id`, `sectorId`, `nationalId`, `email`, `passwordHash`, `firstName`, `lastName`, `phone`, `address`, `familyUnitCode`, `role`, `verificationStatus` (`PENDIENTE_VERIFICACION`, `VERIFICADO`, `RECHAZADO`, `SUSPENDIDO`, `BLOQUEADO`), `verifiedAt`, `verifiedById`.
- **`Sector`**: campos `id`, `name`, `code`, `city`, `maxFamilies`, `boundaryGeoJson`, `status`.
- **`AuditLog`**: trazabilidad de verificación con `action: "APROBACION_VECINO"`.

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Pruebas de integración automatizadas (`Supertest` + `tsx`) contra cluster PostgreSQL real en `/tmp:5434`.
- **Casos Validados:** Registro exitoso de nuevo vecino, rechazo ante duplicidad de cédula o email, validación de estado inicial `PENDIENTE_VERIFICACION` y cambio a `VERIFICADO` mediante token de Presidente con registro en `AuditLog`.
- **Política de Scripts:** Ejecución mediante `npm test` y eliminación obligatoria de cualquier script temporal de testing una vez validada la suite.
