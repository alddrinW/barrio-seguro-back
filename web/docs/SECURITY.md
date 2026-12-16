# Seguridad del frontend

Reglas de seguridad para la web de Barrio Seguro. Aplican a quien programe, revise o despliegue algo en `web/`. Cada regla está escrita para poder comprobarse en una revisión de código.

Barrio Seguro guarda datos de personas vulnerables, violencia intrafamiliar, viviendas vacías y ubicaciones exactas. Un error de seguridad aquí puede poner a alguien en peligro físico. Las reglas de abajo existen por eso.

Documentos relacionados: [PRIVACY.md](PRIVACY.md) (qué datos y cómo se tratan), [CONTRATO_API.md](CONTRATO_API.md) (sesión, errores, archivos), [ARCHITECTURE.md](ARCHITECTURE.md).

---

## 1. Principio base

**El servidor decide; el navegador solo presenta.** Ocultar un botón o un menú según el rol es una comodidad de uso, no una protección. Cualquier persona puede abrir las herramientas del navegador y llamar a la API directamente. Toda autorización real vive en el backend (el token, el rol y el sector se comprueban en cada petición).

Consecuencia práctica: el front nunca debe confiar en un rol que "ya sabe". Debe leer el rol del perfil (`GET /auth/profile`) y tratar un `403` como respuesta normal, no como un fallo.

## 2. Estado actual verificado

Lo que se comprobó en el código de `web/src` al escribir este documento:

| Comprobación | Resultado |
|---|---|
| Uso de `localStorage`, `sessionStorage` o cookies | Ninguno |
| Uso de `console.*` | Ninguno |
| Uso de `innerHTML` o `dangerouslySetInnerHTML` | Ninguno |
| Rutas `/dev/*` en producción | No existen (están bajo `import.meta.env.DEV`) |
| `.env` y `.env.*` en `.gitignore` | Sí (solo se versiona `.env.example`) |
| Cliente de API | Rechaza rutas fuera de la base, URLs con usuario/clave y rutas con `\` |
| Emergencia | Totalmente ficticia: no envía nada |
| Autenticación | **No existe todavía** (fase 2) |
| Archivos sobrantes de la plantilla de Vite | Ya no existen (se eliminaron con la migración a Tailwind) |
| `style` en línea | 2 usos en `IllustrativeMap.jsx` (zoom y posición de marcadores); ver sección 4 |

Esto describe el punto de partida. Las reglas siguientes deben mantenerse al crecer el proyecto.

## 3. Reglas

### 3.1 Sesión y token

| # | Regla |
|---|---|
| S1 | El token solo se envía en la cabecera `Authorization: Bearer`. Nunca en la URL, en el cuerpo ni en parámetros. |
| S2 | El token se guarda en un solo lugar del código (un módulo de sesión), no esparcido por componentes. |
| S3 | **No usar `localStorage`.** El lugar permitido (memoria o `sessionStorage`) se decide según [CONTRATO_API.md](CONTRATO_API.md#26-dónde-guardar-el-token--propuesta). |
| S4 | Ante un `401`, borrar la sesión y llevar al inicio de sesión. Ante un `403`, no cerrar sesión: mostrar el mensaje o "Acceso restringido". |
| S5 | Al cerrar sesión, borrar el token y cualquier dato del usuario en memoria (estado, cachés). |
| S6 | Tras cambiar la contraseña, reemplazar el token por el que devuelve el servidor (el anterior queda invalidado). |
| S7 | Tras `reset-password`, no iniciar sesión automáticamente: pedir que entre con la contraseña nueva. |

### 3.2 Enlaces con token en la URL

El correo de recuperación de contraseña lleva un token en el enlace. Cuando se implemente la pantalla ACC 10:

| # | Regla |
|---|---|
| T1 | Leer el token de la URL y borrarlo enseguida con `history.replaceState`, para que no quede en el historial. |
| T2 | La página debe enviarse con `Referrer-Policy: no-referrer` (ver 3.7) para que el token no salga hacia otros sitios. |
| T3 | No cargar scripts, imágenes ni fuentes de terceros en esa pantalla. |
| T4 | No redirigir a direcciones recibidas por parámetro (`?next=`, `?redirect=`). Si hace falta, aceptar solo rutas internas que empiecen con una sola `/`. |

### 3.3 Contenido y XSS

| # | Regla |
|---|---|
| X1 | No usar `dangerouslySetInnerHTML` ni `innerHTML`. React escapa el texto por defecto: aprovecharlo. |
| X2 | Todo texto escrito por usuarios (títulos, descripciones, nombres, mensajes entre presidencias) se muestra solo como texto. |
| X3 | Antes de poner en un `href` una dirección que vino de un dato (`evidenceUrls`, `officialSourceUrl`, `referenceUrl`, enlaces de grupos), comprobar que empieza con `http://` o `https://`. Nunca `javascript:` ni `data:`. |
| X4 | Los enlaces con `target="_blank"` llevan `rel="noopener noreferrer"`. |
| X5 | No agregar scripts de terceros (analítica, chat, anuncios) sin aprobación del líder y revisión de privacidad. |
| X6 | Los archivos de los usuarios se muestran solo con `<img>`, `<audio>` y `<video>`. No abrirlos como página ni incrustarlos en `<iframe>`. |

### 3.4 Datos sensibles en el navegador

| # | Regla |
|---|---|
| D1 | No guardar en almacenamiento del navegador cédulas, teléfonos, direcciones, ubicaciones, datos de personas vulnerables ni de viviendas vacías. |
| D2 | No poner datos personales en la URL, ni en rutas ni en parámetros (por ejemplo `/vecino/1712345678`). Usar el UUID. |
| D3 | No escribir datos personales ni cuerpos de respuesta en la consola, ni siquiera en desarrollo. |
| D4 | No poner datos personales en el título de la pestaña ni en mensajes de error visibles. |
| D5 | **No mostrar `nationalId` completo.** El login y el perfil lo devuelven completo; usar `nationalIdMasked` (ver 5). |
| D6 | Respetar `accessLevel`. Si el servidor responde `LIMITADO`, mostrar la ubicación como aproximada y no intentar reconstruir lo que falta. |
| D7 | No guardar ni compartir un `signedUrl` de archivo: es un permiso de lectura temporal. |
| D8 | No incluir datos reales en pruebas, capturas de pantalla ni documentación. Usar datos ficticios, como ya hace MOR-MAP. |

### 3.5 Emergencias

| # | Regla |
|---|---|
| E1 | **No mostrar "alerta enviada" hasta que el servidor responda `201`.** Mientras tanto, estado "enviando"; si falla, decirlo con claridad y ofrecer reintentar. |
| E2 | Evitar dobles envíos: desactivar el botón mientras haya una petición en curso. |
| E3 | Mostrar siempre el recordatorio de llamar al **911** (regla de negocio RN-10). La alerta del barrio no reemplaza a los servicios oficiales. |
| E4 | Si no hay conexión o falla el envío, no dar a entender que alguien fue avisado. |
| E5 | El diálogo debe poder usarse con teclado y lector de pantalla (ya usa `<dialog>` con foco gestionado: mantenerlo). |

### 3.6 Subida de archivos

| # | Regla |
|---|---|
| A1 | Comprobar tipo y tamaño antes de subir para dar una respuesta rápida, pero **no confiar en eso**: el servidor valida de nuevo y manda. |
| A2 | Subir un solo archivo por petición, en el campo `file`. |
| A3 | No guardar el archivo seleccionado en almacenamiento del navegador. |
| A4 | Las fotos pueden traer ubicación en sus metadatos (EXIF). Avisar al usuario antes de adjuntar una foto de su vivienda o de un hecho. |

### 3.7 Formularios y contraseñas

| # | Regla |
|---|---|
| F1 | Campos de contraseña con `type="password"`, `autocomplete="current-password"` o `"new-password"` según corresponda. |
| F2 | Aplicar en el formulario la regla completa de contraseña (8 a 128 caracteres, una mayúscula y un número), también en el registro de vecino (el servidor solo exige 8 allí). |
| F3 | Nunca enviar contraseñas por GET ni mostrarlas en mensajes de error. |
| F4 | Mensajes de error de inicio de sesión genéricos ("Credenciales inválidas"). No indicar si el correo existe. |
| F5 | Mostrar al usuario el mensaje que envía el servidor (`message`) pero no el campo `error` si es un texto técnico o una traza. |

### 3.8 Dependencias y entorno

| # | Regla |
|---|---|
| P1 | No instalar dependencias sin autorización del líder (regla ya presente en `CONTRIBUIR.md`). |
| P2 | Instalar con `npm ci`, no `npm install`, para respetar el `package-lock.json`. |
| P3 | Antes de cada entrega correr `npm audit` y revisar lo que aparezca. |
| P4 | Las variables `VITE_*` son públicas: nada de claves, secretos ni tokens. |
| P5 | No subir `.env`, `.env.local`, credenciales ni datos reales. |
| P6 | Si se añade una librería de mapas, definir qué servidor de teselas se usa y agregarlo a la política de contenido (ver 4). |

## 4. Cabeceras y política de contenido (hosting)

El backend ya usa `helmet`, pero eso protege solo las respuestas de la API. La **página** la sirve el hosting del front, que hoy no tiene configuración documentada.

**Propuesta** de cabeceras para producción:

| Cabecera | Valor propuesto |
|---|---|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: <origen de la API> <origen de teselas>; media-src 'self' <origen de la API>; connect-src 'self' <origen de la API>; frame-ancestors 'none'; base-uri 'self'; form-action 'self'` |
| `Referrer-Policy` | `no-referrer` |
| `X-Content-Type-Options` | `nosniff` |
| `Permissions-Policy` | Permitir solo `geolocation` para el propio sitio; denegar cámara y micrófono hasta que existan esas funciones |
| `Strict-Transport-Security` | Solo con HTTPS en todo el dominio |

Notas: con Tailwind casi todo el estilo es CSS compilado (un solo archivo propio), pero quedan 2 usos de `style` en línea en `IllustrativeMap.jsx`; mientras existan, la política necesita `'unsafe-inline'` en los estilos. Se puede eliminar sustituyéndolos por variables CSS o clases. Los valores entre `<…>` se completan con los dominios reales. Esta propuesta debe probarse en un entorno de pruebas antes de activarla, porque una política demasiado estricta rompe el mapa.

Además: el hosting debe servir un fallback de SPA (todas las rutas devuelven `index.html`) sin cambiar el Dockerfile del backend, como ya indica el `README.md`.

## 5. Hallazgos del backend que afectan al front

Detectados al revisar el código del backend. No se tocaron: se listan para quien mantenga `backend/`.

| # | Hallazgo | Riesgo | Qué hace el front mientras tanto |
|---|---|---|---|
| B1 | `POST /auth/login` y `GET /auth/profile` devuelven `nationalId` **completo** (el perfil además trae `nationalIdMasked`) | Exposición innecesaria de la cédula | Ignorar `nationalId`; usar la versión enmascarada |
| B2 | `POST /auth/login` **no tiene límite de intentos** (los tiene `forgot-password`, `reset-password` e `invitations/validate`) | Ataques de fuerza bruta a contraseñas | Nada que el front pueda arreglar |
| B3 | `JWT_SECRET` tiene un valor por defecto público si falta la variable | Tokens falsificables | Nada |
| B4 | `CORS_ORIGIN="*"` por defecto y no admite lista separada por comas aunque el `.env.example` lo diga | Origen abierto o mal configurado | Usar un solo origen en producción |
| B5 | El censo (`POST /users/census`) crea cuentas con una contraseña fija escrita en el código | Cuentas con clave conocida | No ofrecer ese flujo hasta corregirlo |
| B6 | Rutas inexistentes responden en HTML, no en el formato JSON de la API | Errores que el cliente no sabe leer | Manejar respuestas que no son JSON |
| B7 | El botón de pánico guarda la alerta y los vecinos a notificar, pero no confirmé un envío real por push, SMS o correo | Una persona puede creer que pidió ayuda y nadie fue avisado | No afirmar "vecinos alertados" salvo lo que confirme el servidor, y mostrar el aviso del 911 |
| B8 | Las preferencias de notificación se guardan pero no se aplican | Falsa sensación de control | No prometer que se respetan |

## 6. Lista de comprobación para cada Pull Request

Marcar antes de pedir revisión:

- [ ] No hay `localStorage`, `console.*`, `innerHTML` ni `dangerouslySetInnerHTML` nuevos (`grep` sobre `web/src`).
- [ ] Ningún dato personal real en el código, en las pruebas ni en las capturas.
- [ ] Los enlaces dinámicos validan `http`/`https` y los externos llevan `rel="noopener noreferrer"`.
- [ ] No se muestra `nationalId` completo ni se guarda en estado persistente.
- [ ] Las pantallas con datos sensibles (MOR-CUID, ADM-CUID, emergencias) tratan `403` y `accessLevel`.
- [ ] No hay dependencias nuevas sin autorización; `npm audit` revisado.
- [ ] `npm run lint`, `node --test` y `npm run build` pasan.
- [ ] Si toca emergencias: cumple E1 a E5.

## 7. Si algo sale mal

| Situación | Qué hacer |
|---|---|
| Se subió un `.env` o un dato real al repositorio | Avisar de inmediato al líder. Quitarlo del historial es tarea de quien administre el repo; cambiar cualquier clave afectada. No basta con borrar el archivo en un commit nuevo. |
| Se sospecha que un token se filtró | Cambiar la contraseña del usuario (invalida sus sesiones). Si es masivo, el backend puede rotar `JWT_SECRET`, lo que cierra todas las sesiones. |
| Se encuentra una vulnerabilidad | Avisar en privado al líder del proyecto; no abrir una incidencia pública con los detalles. **Pendiente:** definir y escribir aquí el canal oficial. |

## 8. Mantenimiento

Revisar este documento cuando: se implemente la autenticación (fase 2), se elija el lugar del token, se agregue un mapa real, se defina el hosting o el backend corrija alguno de los hallazgos de la sección 5 (en ese caso, quitarlo de la tabla).
