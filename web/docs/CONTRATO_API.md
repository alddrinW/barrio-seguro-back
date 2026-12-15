# Contrato de API para el frontend

Guía para consumir el backend de Barrio Seguro desde la web. Resume cómo se autentica, cómo llegan las respuestas y los errores, cómo se pagina, cómo se suben archivos y qué esperar de CORS.

- **Fuente de verdad de rutas y cuerpos:** el Swagger del backend (`GET /api/docs` con el backend corriendo, o [`backend/src/swagger/swagger.json`](../../backend/src/swagger/swagger.json)). Se genera con `npm run swagger:generate` desde las rutas y esquemas Zod reales.
- **Qué NO es fuente de verdad:** los ejemplos de la sección 9 de cada HU. Son de la V1. Lista de cambios de V2 en [`INFORME_FINAL_V2.md`](../../backend/docs/v2/INFORME_FINAL_V2.md).
- **Qué pantalla usa qué endpoint:** [MAPA_PANTALLAS.md](MAPA_PANTALLAS.md).
- Este documento describe lo que hace el código del backend hoy. Lo marcado como **Propuesta** es una recomendación para el frontend y todavía no existe.

---

## 1. Dirección base

| Concepto | Valor |
|---|---|
| Prefijo de todas las rutas | `/api` |
| Puerto por defecto del backend | `5000` (variable `PORT`) |
| Documentación interactiva | `/api/docs` |
| Salud del servicio | `GET /api/health` |
| Variable del front | `VITE_API_BASE_URL` en `web/.env.local` |

`VITE_API_BASE_URL` debe **incluir `/api`**. Ejemplo local: `http://localhost:5000/api`. El cliente (`src/shared/api/client.js`) exige que cada ruta empiece con `/` y que quede dentro de esa base, así que se escribe `api('/auth/login')`, no `api('/api/auth/login')`.

> El Swagger lista como servidor `http://localhost:3000/api`, pero el backend escucha en `5000`. Ignorar ese valor.

Nunca guardar secretos en variables `VITE_*`: quedan dentro del paquete público.

## 2. Autenticación

### 2.1 Inicio de sesión

`POST /auth/login` con `{ email, password }`. Respuesta `200`:

```json
{
  "success": true,
  "message": "Inicio de sesion exitoso",
  "data": {
    "token": "<JWT>",
    "user": {
      "id": "…", "email": "…", "firstName": "…", "lastName": "…",
      "phone": "+593…", "address": "…", "familyUnitCode": "…",
      "role": "RESIDENTE", "verificationStatus": "VERIFICADO",
      "sector": { "id": "…", "name": "…", "code": "…", "status": "ACTIVO" },
      "nationalId": "<cédula completa>"
    }
  }
}
```

> **Atención:** `user.nationalId` llega completo. El front no debe mostrarlo, guardarlo ni imprimirlo. Para mostrar la cédula usar `nationalIdMasked` de `GET /auth/profile`. Ver [SECURITY.md](SECURITY.md).

### 2.2 Cómo se envía el token

Todas las rutas protegidas piden la cabecera:

```
Authorization: Bearer <token>
```

No se usan cookies, así que **no** se debe usar `credentials: 'include'` y no hay token CSRF.

### 2.3 Contenido del token y duración

El JWT lleva `userId`, `email`, `role`, `sectorId`, `familyUnitCode`, `verificationStatus` y `tv` (versión de sesión). Dura lo que diga `JWT_EXPIRES_IN` (por defecto **24 horas**). **No hay refresh token ni endpoint para renovar.** Cuando vence, el usuario debe iniciar sesión otra vez.

El servidor, además, consulta la base en cada petición. Por eso el rol que cuenta es el del servidor y no el que tenga el token guardado: si un administrador cambia tu rol, el cambio vale de inmediato.

### 2.4 Qué hacer según el código de error de autenticación

| Situación | Código | Mensaje del servidor | Qué hace el front |
|---|---|---|---|
| Sin cabecera o sin formato Bearer | `401` | Cabecera de autenticacion requerida… | Ir a inicio de sesión |
| Token inválido o vencido | `401` | Token de autenticacion invalido o expirado | Borrar sesión, ir a inicio de sesión |
| Sesión invalidada (cambio o restablecimiento de contraseña) | `401` | La sesion fue invalidada… | Borrar sesión, ir a inicio de sesión |
| Usuario inactivo, bloqueado o suspendido | `403` | Usuario inactivo, bloqueado… / suspendido hasta … | Mostrar el mensaje; no reintentar |
| Credenciales incorrectas | `401` | Credenciales de acceso invalidas | Mostrar error en el formulario |
| Cuenta inactiva al iniciar sesión | `403` | Cuenta de usuario inactiva o suspendida | Mostrar el mensaje |
| Rol sin permiso | `403` | No posee los permisos necesarios… | Pantalla "Acceso restringido" (ACC 31) |
| Vecino no verificado | `403` | Se requiere ser vecino verificado… | Mensaje de verificación pendiente |

Un `401` y un `403` no significan lo mismo: el `401` cierra sesión, el `403` no.

### 2.5 Cambio de contraseña

`PATCH /auth/password` con `{ currentPassword, newPassword }` invalida **todas** las sesiones y devuelve un token nuevo. El front debe reemplazar el token guardado con el nuevo; si no, la siguiente petición dará `401`. Lo mismo ocurre tras `POST /auth/reset-password`: la persona debe volver a iniciar sesión.

### 2.6 Dónde guardar el token — **Propuesta**

No hay decisión tomada. Opciones, de más a menos segura:

| Opción | Ventaja | Costo |
|---|---|---|
| Solo en memoria (variable del módulo) | Un script malicioso no lo lee del almacenamiento | Se pierde al recargar: hay que volver a entrar |
| `sessionStorage` | Sobrevive a recargas, se borra al cerrar la pestaña | Lo puede leer cualquier script de la página (XSS) |
| `localStorage` | Sobrevive al cerrar el navegador | Mismo riesgo y dura más: **no usar** |

Propuesta: `sessionStorage` mientras no exista un refresh token, con las defensas de [SECURITY.md](SECURITY.md) (sin `innerHTML`, sin scripts de terceros). Cualquier opción debe acordarse con el líder del proyecto antes de implementarse.

## 3. Formato de las respuestas

### 3.1 Éxito

```json
{ "success": true, "data": …, "message": "texto opcional", "meta": { … } }
```

`data` es el recurso, una lista o `null`. `meta` solo aparece en listados paginados.

### 3.2 Error

```json
{ "success": false, "message": "Texto para mostrar", "error": … }
```

`error` es opcional y su forma depende del caso.

| Código | Cuándo | `error` |
|---|---|---|
| `400` | Datos inválidos, JSON mal formado, archivo no permitido | Lista de `{ field, message }` si la validación falló |
| `401` | Sin sesión o sesión inválida | — |
| `403` | Sin permiso, o pedir datos de otro sector | — |
| `404` | Recurso inexistente, código de invitación inválido | A veces `{ reason }` |
| `409` | Conflicto de estado: código vencido, cupo lleno, respuesta duplicada | A veces `{ reason }` |
| `429` | Demasiados intentos | — (ver 3.4) |
| `500` | Fallo del servidor | El texto es genérico en producción |

### 3.3 Errores por campo (formularios)

Cuando falla la validación llega `400` con `message: "Error en los datos de entrada"` y:

```json
{
  "success": false,
  "message": "Error en los datos de entrada",
  "error": [
    { "field": "latitude", "message": "latitude es obligatoria" },
    { "field": "evidenceUrls.0", "message": "URL de evidencia invalida" }
  ]
}
```

`field` usa puntos para anidados y números para posiciones de listas. Sirve para marcar el campo con `aria-invalid` y mostrar `message` junto a él (el componente `Field` ya lo soporta con su propiedad `error`).

### 3.4 Límite de intentos (`429`)

Solo tres rutas públicas lo aplican, por IP y por ventana de 15 minutos:

| Ruta | Máximo |
|---|---|
| `POST /auth/forgot-password` | 5 |
| `POST /auth/reset-password` | 10 |
| `POST /invitations/validate` | 10 |

La respuesta trae la cabecera `Retry-After` (en segundos). El front debe mostrar el tiempo de espera y desactivar el botón. **`POST /auth/login` no tiene límite** (ver SECURITY.md).

### 3.5 Respuestas que no son JSON

El backend **no tiene un manejador de rutas inexistentes**: una ruta mal escrita responde con la página de error por defecto de Express (HTML), no con el formato de arriba. El cliente no debe asumir que toda respuesta es JSON.

### 3.6 Lo que hace hoy el cliente (`shared/api/client.js`) — **brecha**

| Lo que pasa hoy | Consecuencia |
|---|---|
| Si la respuesta no es `ok`, lanza `ApiError(status)` y **descarta el cuerpo** | Se pierden `message` y los errores por campo del 3.3 |
| No agrega la cabecera `Authorization` | Ninguna ruta protegida se puede llamar |
| No distingue `401` de `403` | No hay cierre de sesión automático |
| No lee `Retry-After` | No se puede informar la espera del `429` |

**Propuesta** para la fase 2 (hoy `CONTRIBUIR.md` prohíbe tocar el cliente en la fase 1):

```js
export class ApiError extends Error {
  constructor(status, message, details, retryAfter) {
    super(message || `Error de API (${status})`);
    this.name = 'ApiError';
    this.status = status;       // 400, 401, 403, 409, 429…
    this.details = details;     // lista [{ field, message }] o { reason }
    this.retryAfter = retryAfter; // segundos, solo en 429
  }
}
// En request(): leer el cuerpo antes de lanzar el error, y añadir
// Authorization desde un único lugar (getToken) para no esparcir el token.
```

## 4. Paginación

Parámetros de consulta (en todos los listados paginados):

| Parámetro | Regla |
|---|---|
| `page` | Entero ≥ 1. Por defecto `1` |
| `limit` | Entero de 1 a 100. Por defecto `20` |

La paginación llega en `meta`, no dentro de `data`:

```json
{
  "success": true,
  "message": "Eventos",
  "data": [ { … }, { … } ],
  "meta": { "total": 42, "page": 1, "limit": 20, "totalPages": 3 }
}
```

Algunos listados envuelven `data` con datos extra además de `items`:

| Endpoint | Forma de `data` |
|---|---|
| `GET /incidents/mine` | `{ items, totals }` |
| `GET /emergencies` | `{ items, unreadCount }` |
| `GET /events/{id}/attendees` | `{ items, capacity }` |

Los valores no válidos (por ejemplo `limit=500`) devuelven `400` con errores por campo. Confirmar la forma exacta de cada listado en el Swagger.

## 5. Subida y lectura de archivos

### 5.1 Subir

`POST /uploads` con `multipart/form-data`, **un solo archivo** en el campo `file`. Solo vecinos verificados (o presidencia y superadmin). El cliente ya soporta `FormData` y no fuerza el `Content-Type`.

| Tipo | Formatos aceptados | Tamaño máximo (por defecto) |
|---|---|---|
| Foto | `jpg`, `png`, `webp`, `heic` | 8 MB |
| Audio | `mp3`, `m4a`, `aac`, `ogg`, `webm`, `wav` | 15 MB |
| Video | `mp4`, `webm`, `mov` | 50 MB |

El servidor comprueba el contenido real del archivo, no solo la extensión: renombrar un archivo no sirve. Los límites son configurables en el backend (`UPLOAD_MAX_*_MB`), así que el front debe validar tamaño y tipo antes de subir pero **no** fiarse de estos números: el servidor manda.

Respuesta:

```json
{
  "id": "…", "kind": "FOTO", "mimeType": "image/webp", "sizeBytes": 123456,
  "url": "https://host/api/uploads/<id>",
  "signedUrl": "https://host/api/uploads/<id>/content?exp=…&sig=…",
  "expiresAt": "2026-12-15T12:30:00.000Z"
}
```

### 5.2 Dos tipos de dirección

| Campo | Para qué sirve | ¿Necesita sesión? | ¿Caduca? |
|---|---|---|---|
| `url` | Guardarla en el recurso (por ejemplo en `evidenceUrls`) | Sí, al pedirla con `GET /uploads/{id}` | No |
| `signedUrl` | Mostrar la imagen, audio o video en la pantalla | **No**, la firma es la autorización | Sí (por defecto 15 minutos, `SIGNED_URL_TTL_SECONDS`) |

### 5.3 Flujo para un aviso con evidencia

1. Subir cada archivo con `POST /uploads`.
2. Enviar los `url` (no los `signedUrl`) en `evidenceUrls` de `POST /incidents` (máximo 10).
3. Para mostrar la evidencia, leer `evidence[]` de `GET /incidents/{id}`: cada elemento trae un `signedUrl` fresco. Si una URL firmada ya venció, pedir otra con `GET /uploads/{id}` (con token).

Nunca guardar ni compartir un `signedUrl`: es un enlace temporal con permiso de lectura. Quien lo tenga puede abrir el archivo hasta que venza.

## 6. CORS

El backend usa `cors({ origin: CORS_ORIGIN })` con `helmet`. Consecuencias para el front:

- Con `CORS_ORIGIN="*"` (valor por defecto) acepta cualquier origen.
- **No usar** `credentials: 'include'`: el backend no activa credenciales y, con `*`, el navegador lo rechazaría.
- El `.env.example` del backend dice que `CORS_ORIGIN` admite varios orígenes separados por coma, pero el código pasa el texto tal cual a `cors`, que lo trataría como **un solo origen exacto**. Hasta que se corrija en el backend, usar un único origen en producción.
- En desarrollo se puede evitar CORS con un proxy de Vite (`server.proxy`). Hoy `vite.config.js` no lo tiene configurado.

## 7. Roles, sectores y estados

### 7.1 Roles (`role`)

| Valor | Notas |
|---|---|
| `SUPERADMIN` | Acceso transversal; es el único que puede consultar otro sector |
| `PRESIDENTE`, `ADMIN_SECTOR` | El backend los trata como equivalentes |
| `DIRECTIVA`, `VECINO_LIDER` | Equivalentes entre sí |
| `VECINO_VERIFICADO`, `RESIDENTE` | Equivalentes entre sí |
| `AUTORIDAD`, `AUTORIDAD_POLICIAL` | Autoridades |
| `COLABORADOR_EXTERNO` | Existe en el enum, pero asignarlo da `400` |

### 7.2 Estado de verificación (`verificationStatus`)

`PENDIENTE_VERIFICACION`, `VERIFICADO`, `RECHAZADO`, `SUSPENDIDO`, `BLOQUEADO`. Un `BLOQUEADO` no puede usar la API; un `SUSPENDIDO` queda fuera hasta su fecha de fin.

### 7.3 Regla del sector

El sector sale del **token**, no del cuerpo. Si el front envía un `sectorId` de otro barrio, el servidor responde `403`. Solo `SUPERADMIN` puede elegir sector. Por eso las pantallas no deben ofrecer un selector de sector a los demás roles.

### 7.4 Catálogos para formularios

| Dato | Valores |
|---|---|
| Urgencia de un aviso (`urgency`) | `INFORMATIVO`, `IMPORTANTE`, `EMERGENCIA` |
| Visibilidad de un aviso | `SOLO_BARRIO`, `BARRIOS_VINCULADOS`, `SOLO_AUTORIDADES` |
| Categorías de aviso | Pedirlas a `GET /incidents/catalog` (mejor que escribirlas a mano en el front) |
| Estados de un aviso | `EMITIDA`, `RECIBIDO`, `EN_VERIFICACION`, `EN_REVISION`, `PATRULLA_DESPACHADA`, `DERIVADO`, `RESUELTA`, `ATENDIDO`, `FALSA_ALARMA`, `CERRADO` |
| Estados de un evento | `PROGRAMADO`, `EN_CURSO`, `FINALIZADO`, `CANCELADO` |
| Estados de vivienda vacía | `EN_REVISION`, `VIGILANCIA_ACTIVA`, `SIN_VIGILANCIA`, `FINALIZADA`, `RECHAZADA` (`REGISTRADA` y `CANCELADA` son antiguos) |
| Tipos de punto de interés | `AREA_VERDE`, `PUNTO_SEGURO`, `NEGOCIO`, `PUNTO_TURISTICO`, `MUNICIPIO`, `INFOCENTRO` |

La lista de estados del aviso tiene valores solapados porque el backend los conserva por compatibilidad. Las pantallas deben mostrar etiquetas en español claras y no los valores crudos.

## 8. Reglas de formato de datos

| Dato | Regla |
|---|---|
| Contraseña (al crear, restablecer o cambiar) | 8 a 128 caracteres, al menos una mayúscula y un número. En `register-resident` solo se exigen 8 a 128 caracteres: **el front debe aplicar la regla completa en todos los formularios** |
| Teléfono | El servidor lo normaliza a `+593…`. Acepta `09XXXXXXXX`, `9XXXXXXXX`, fijos de 8 dígitos, `593…` y `+593…`. Devuelve `400` si no es válido |
| Fechas | ISO 8601 en texto (`2026-12-15T12:30:00.000Z`) |
| Coordenadas | `latitude` de -90 a 90, `longitude` de -180 a 180, números (no texto) |
| Identificadores | UUID |
| Aviso nuevo | Título 5 a 120 caracteres, descripción 10 a 2000, referencia de ubicación 3 a 200 |
| Evento nuevo | Descripción de al menos 20 caracteres; la fecha de fin debe ser posterior a la de inicio |

## 9. Ejemplos

**Aviso nuevo** (`POST /incidents`, ya con la evidencia subida):

```json
{
  "category": "VIALIDAD",
  "urgency": "IMPORTANTE",
  "title": "Bache grande sin tapa de alcantarilla",
  "description": "En la esquina de Madrid y Toledo falta la tapa metálica; hay riesgo de noche.",
  "latitude": -0.2115,
  "longitude": -78.4878,
  "addressReference": "Esquina de Madrid y Toledo",
  "isAnonymous": false,
  "evidenceUrls": ["https://host/api/uploads/<id>"]
}
```

Respuesta `201` con `data` y el mensaje "Reporte registrado…".

**Validar un código de invitación** (`POST /invitations/validate`, público):

- `200`: `{ valid: true, reason: "VALIDA", sector: { id, name, code, city }, expiresAt, remainingUses }`. El `sector.id` es el que se usa luego en `POST /users/register-resident`.
- `404`: `error: { reason: "INVALIDA" }`.
- `409`: `error: { reason: "VENCIDA" }` o `{ reason: "AGOTADA" }`.

## 10. Funciones provisionales del backend

El front no debe presentarlas como terminadas:

| Función | Estado real |
|---|---|
| Exportar PDF o Excel (`POST /analytics/reports/export`) | Devuelve una URL provisional. Solo el CSV es real |
| Generar expediente (`POST /community/infrastructure/{id}/generate-dossier`) | Devuelve una URL provisional |
| Correo de recuperación de contraseña | Necesita SMTP configurado; sin él no se envía |
| Preferencias de notificación | Se guardan, pero no se aplican al enviar alertas |
| Botón de pánico | Registra la alerta y los vecinos a notificar; no confirmé el envío real por push, SMS o correo |
| Colaborador externo | No implementado |

## 11. Cómo mantener este documento

1. Tras cada cambio del backend, correr `npm run swagger:generate` y revisar `INFORME_FINAL_V2.md` o su sucesor.
2. Si cambia un código de error, un límite o el formato de `meta`, actualizar las secciones 2 a 5.
3. Cuando el cliente de `shared/api/client.js` se actualice según la sección 3.6, quitar la tabla de brechas.
