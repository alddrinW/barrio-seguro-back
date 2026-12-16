# Privacidad del frontend

Cómo debe tratar la web de Barrio Seguro los datos personales: qué datos maneja, quién puede verlos, cómo se muestran y qué se debe evitar. Complementa a [SECURITY.md](SECURITY.md).

> **Este documento no es asesoría legal.** Se basa en lo que hace el código y en los requisitos del proyecto (RNF-02 y RN-08 en [`REQUIREMENTS.md`](../../backend/docs/requirements/REQUIREMENTS.md)). En Ecuador aplica la Ley Orgánica de Protección de Datos Personales; el texto del aviso de privacidad, los plazos de conservación y las obligaciones ante una filtración deben revisarse con asesoría legal antes de publicar.

---

## 1. Por qué es un tema crítico aquí

Barrio Seguro no es una red social. Maneja información que, si se expone, puede causar daño físico:

- Quién vive solo o ausente (viviendas vacías).
- Dónde viven personas vulnerables y qué condición tienen.
- Quién pide ayuda por violencia intrafamiliar, y con qué contacto seguro.
- La ubicación exacta de quien activa una alerta de emergencia.

Por eso la regla general es: **mostrar lo mínimo, a quien corresponde, durante el tiempo necesario.**

## 2. Principios para el front

| # | Principio | En la práctica |
|---|---|---|
| 1 | **Mínimo necesario** | Pedir solo los campos que la pantalla necesita. No añadir campos "por si acaso". |
| 2 | **El servidor decide qué se ve** | Mostrar solo lo que la API devuelve. No intentar completar, deducir ni reconstruir datos que el servidor ocultó (por ejemplo, ubicación aproximada). |
| 3 | **Consentimiento explícito** | Casillas sin marcar de antemano, texto claro, y no continuar sin aceptar cuando el servidor lo exige. |
| 4 | **Transparencia** | Decir para qué se usa cada dato sensible, junto al campo. |
| 5 | **Sin rastro en el navegador** | No guardar datos personales en almacenamiento, URLs, consola ni título de pestaña (reglas D1 a D4 de SECURITY.md). |
| 6 | **Enmascarar por defecto** | Cédulas y teléfonos parcialmente ocultos salvo que la función exija verlos completos. |
| 7 | **Terceros declarados** | Todo servicio externo (mapa, correo, SMS) debe figurar en la sección 9. |

## 3. Inventario de datos

Datos que la plataforma maneja según el esquema del backend (`prisma/schema.prisma`). "Sensibilidad" es una valoración de este documento, no una clasificación legal.

| Dato | Pantallas relacionadas | Sensibilidad | Quién puede verlo (según el backend) | Cómo tratarlo en el front |
|---|---|---|---|---|
| Cédula | ACC 04, 12 | Alta | El titular; la directiva en procesos de verificación | Mostrar solo `nationalIdMasked` (todo oculto salvo los últimos 4). Ignorar `nationalId` completo |
| Nombre, correo | ACC 02, 04, 12, 13 | Media | El titular; directiva del sector | Mostrar donde sea necesario; no en URLs |
| Teléfono | ACC 04, 13; contactos | Alta | Titular, directiva, y contactos autorizados | El servidor lo normaliza a `+593…`. En avisos de otros vecinos suele llegar `null`: no mostrar un hueco ni intentar inferirlo |
| Dirección del domicilio | ACC 04, 13; MOR-CUID | Alta | Titular y directiva | No mostrarla en listados públicos ni en el mapa |
| Hogar (nombre, tamaño, relación) | ACC 04, 26 | Media | Titular y directiva | |
| Integrantes del hogar (nombre, año de nacimiento, cédula opcional) | ACC 26; ADM-TERR 11, 12 | Alta | Titular y directiva | Pueden ser menores y no tienen cuenta: informar al titular de que registra datos de terceros |
| Consentimiento (fecha y versión) | ACC 04, 12 | — | Titular | Enviar `consentAccepted` y `consentVersion`; mostrar en el perfil cuándo se aceptó |
| Ubicación de un aviso | MOR-REP 10; MOR-MAP 02B, 04B | Alta | Exacta: autor, directiva, autoridad asignada. Para otros vecinos: aproximada (~110 m) | Respetar `locationPrecision`/`accessLevel`; no dibujar un punto más preciso de lo recibido |
| Autoría de un aviso | MOR-REP; ADM-SEG 03 | Alta | Si es anónimo, solo el propio autor ve que es suyo; los demás ven "Vecino Anónimo" | No intentar distinguir ni identificar avisos anónimos |
| Evidencias (foto, audio, video) | MOR-REP 10 | Alta | Autor, personal del sector, autoridad | Mostrar con `signedUrl`; avisar del EXIF (SECURITY A4) |
| Vivienda vacía (dirección, fechas de ausencia, vecino de confianza, teléfonos, instrucciones) | MOR-CUID 20 a 22; ADM-CUID 20 a 22 | **Muy alta** | Dueño, directiva, autoridad asignada y personas con acceso otorgado (RN-08). Nivel de detalle según rol | Nunca en listados abiertos, en el mapa general ni en mensajes. Respetar `accessLevel` |
| Persona vulnerable (nombre, cédula, edad, condición, dirección, coordenadas, notas) | ADM-CUID 55, 56 | **Muy alta** | Según rol y contactos de apoyo aprobados | Solo en pantallas de ADM-CUID; sin copiar, sin exportar, sin guardar en el navegador |
| Solicitud de ayuda privada / violencia intrafamiliar (tipo, descripción, contacto seguro, horario preferido) | MOR-CUID 49; ADM-CUID 56 | **Crítica** | Quien la hizo y las personas a quienes se asigna o se da acceso | Ver sección 6 |
| Ubicación de una emergencia | MOR-REP 37, 38; ADM-SEG 36, 37 | Alta | Vecinos notificados, directiva, autoridades | Mostrar solo mientras la alerta esté vigente o el usuario tenga derecho |
| Sanciones y bitácora de auditoría | ADM-SEG 53, 54; ADM-SEG 40 | Alta | Presidencia y superadmin | La bitácora guarda la **IP** de quien actúa: no mostrar la IP a quien no la necesite |
| Firmantes de una obra | COMUNIDAD 47; ADM-PART INF | Media | Solo directiva ve nombres | No mostrar nombres a vecinos |
| Asistentes a un evento | MOR-PART 17; ADM-PART 19 | Media | Organizador y directiva | El detalle del evento no los incluye |
| Voto en una encuesta | COMUNIDAD 43, 45 | Media | Resultados agregados para todos | No mostrar quién votó qué |

## 4. Reglas por situación

### 4.1 Mostrar datos

| # | Regla |
|---|---|
| M1 | Mostrar cédulas solo con `nationalIdMasked`. |
| M2 | Si un campo llega `null` porque el servidor lo ocultó (por ejemplo `phone` de otro vecino), no mostrar "sin teléfono" como si fuera un dato real: ocultar la fila o indicar "no disponible". |
| M3 | Un aviso con `accessLevel: "LIMITADO"` no muestra ni evidencias ni contacto del autor. |
| M4 | En listados y en el mapa, mostrar lo mínimo (tipo, estado, zona aproximada). El detalle va en su propia pantalla. |
| M5 | Las pantallas con datos muy sensibles no se muestran en listados de búsqueda globales ni en vistas previas. |
| M6 | Por defecto, aplicar `noindex` a todas las páginas (`<meta name="robots" content="noindex">`): la web de un barrio no debe aparecer en buscadores. |

### 4.2 Pedir datos

| # | Regla |
|---|---|
| P1 | Cada campo sensible lleva un texto corto que explique para qué se pide. |
| P2 | El registro (ACC 04) exige aceptar el tratamiento de datos antes de enviar. El servidor responde `400` si llega `consentAccepted: false`. Enviar también `consentVersion`. |
| P3 | Al registrar personas vulnerables, la casilla de consentimiento informado de la persona (`hasInformedConsent`) es obligatoria y no se marca por defecto. |
| P4 | Al registrar integrantes del hogar o a un tercero, advertir que se están registrando datos de otra persona. |
| P5 | No pedir la cédula en pantallas donde no hace falta. |

### 4.3 Ubicación del dispositivo (GPS)

| # | Regla |
|---|---|
| G1 | Pedir el permiso del navegador **solo cuando el usuario use una función que lo necesita** (reportar, emergencia, "cerca de mí"), nunca al cargar la página. |
| G2 | Explicar antes para qué se usa y qué pasa si se niega. Toda función con GPS debe tener una alternativa manual (escribir la dirección o marcarla en el mapa). |
| G3 | No guardar la posición del usuario más allá de la petición en curso. |
| G4 | En emergencias, mostrar al usuario qué ubicación se va a enviar antes de confirmar. |

### 4.4 Mapa

El mapa actual es ilustrativo y no consulta a ningún tercero. Si se incorpora uno real:

| # | Regla |
|---|---|
| R1 | Elegir el proveedor de teselas antes de implementar y registrarlo en la sección 9: cada tesla que se descarga le muestra al proveedor la zona que mira el usuario y su dirección IP. |
| R2 | No mostrar en el mapa general las viviendas vacías, personas vulnerables ni solicitudes de ayuda. |
| R3 | No dibujar puntos más precisos que la ubicación aproximada que entregó el servidor. |

## 5. Anonimato

Un aviso anónimo oculta al autor ante los demás (se muestra "Vecino Anónimo"), pero **no es anónimo para el sistema**: el backend guarda quién lo envió y la bitácora registra la IP. El texto de la pantalla MOR-REP 10 no debe prometer anonimato absoluto. Redacción sugerida: "Tu nombre no se mostrará a otros vecinos."

## 6. Pantallas de máxima sensibilidad

Aplican a **MOR-CUID 49 (Ayuda en privado)**, **ADM-CUID 55 y 56** y cualquier pantalla sobre violencia intrafamiliar.

| # | Regla |
|---|---|
| V1 | **Salida rápida (propuesta):** botón siempre visible que lleve a una página neutra reemplazando la actual en el historial (`location.replace`), para que un tercero que mire la pantalla no vea el contenido ni pueda volver con "Atrás". |
| V2 | No dejar rastro en el historial del navegador: no poner datos ni identificadores sensibles en la URL. |
| V3 | No enviar nunca estos datos por correo, mensaje ni notificaciones de pantalla. Las notificaciones no deben revelar el contenido ("Tienes una novedad", no "Tu solicitud de ayuda por violencia…"). |
| V4 | Mostrar siempre el recordatorio de contactar al **911** y los contactos oficiales (MOR-CUID 24). |
| V5 | Quien consulta estas pantallas debe verlas solo con el rol y el acceso otorgado: tratar `403` sin dar pistas de si el registro existe. |
| V6 | El texto de ayuda de estas pantallas debe estar revisado por quien conozca el tema (no solo por el equipo técnico). |

## 7. Derechos de las personas y qué soporta hoy el sistema

| Derecho | Qué hay hoy | Estado |
|---|---|---|
| Acceso a mis datos | `GET /auth/profile`, `GET /users/me/family` | Existe |
| Rectificación | `PATCH /users/me` (cambiar dirección o sector vuelve a verificación), `PATCH /auth/password` | Existe |
| Eliminación / supresión | No encontré ningún endpoint para borrar la cuenta ni los datos | **Falta.** RNF-02 lo menciona como requisito |
| Exportar mis datos | No encontré endpoint | **Falta** |
| Oposición / retirar consentimiento | No hay endpoint para retirar el consentimiento | **Falta** |
| Conservación | No encontré una política escrita de cuánto tiempo se guarda cada dato (solo hay backups diarios, RNF-12) | **Falta definirla** |

El front no puede ofrecer botones de "eliminar mi cuenta" o "descargar mis datos" hasta que el backend los implemente. Mientras tanto, la pantalla de perfil no debe prometerlos. Conviene que el aviso de privacidad indique un contacto humano para estas solicitudes.

## 8. Aviso de privacidad y consentimiento

El backend ya guarda `consentAcceptedAt` y `consentVersion` (por defecto `"v1"`), pero **no hay un texto de aviso de privacidad en el repositorio**. Falta escribirlo y mostrarlo.

Contenido mínimo que debería tener (a redactar y validar legalmente):

1. Quién es el responsable de los datos y cómo contactarlo.
2. Qué datos se recogen y para qué.
3. Quién puede ver cada tipo de dato (vecinos, directiva, autoridades).
4. Cuánto tiempo se conservan.
5. Con qué terceros se comparten (sección 9).
6. Cómo ejercer los derechos de la sección 7.
7. Qué pasa con los datos de terceros (integrantes del hogar, personas vulnerables).

Cuando el texto cambie de forma importante, subir la `consentVersion` y volver a pedir la aceptación.

## 9. Terceros que reciben datos

| Servicio | Qué recibe | Estado |
|---|---|---|
| Servidor de la API (Dokploy) | Todo | En uso |
| Proveedor de correo (SMTP) | Correo del usuario y enlace de recuperación | Pendiente de configurar |
| Notificaciones push, SMS | Teléfono, contenido de la alerta | **No verificado** que estén integrados |
| Teselas del mapa | Zona consultada e IP del usuario | No existe (el mapa es ilustrativo). Definir antes de integrar |
| Analítica, publicidad, chat | — | **No permitido** sin aprobación y revisión (SECURITY X5) |

Cualquier cambio en esta tabla debe reflejarse en el aviso de privacidad.

## 10. Lo que el backend ya hace bien

Para no duplicar trabajo en el front: el servidor ya enmascara la cédula en el perfil, devuelve ubicación aproximada y sin evidencias en avisos de nivel limitado, oculta al autor de los avisos anónimos, filtra los listados al sector del token, no incluye asistentes en el detalle de un evento, muestra firmantes solo a la directiva y guarda contraseñas con hash. El front debe respetar esas decisiones, no deshacerlas.

## 11. Lista de comprobación para pantallas con datos personales

- [ ] Está en la tabla de la sección 3 (si es un dato nuevo, se agregó).
- [ ] Muestra solo lo mínimo necesario.
- [ ] Respeta `accessLevel`, `locationPrecision` y los valores `null`.
- [ ] No guarda nada personal en el navegador ni lo pone en la URL.
- [ ] Si pide un dato sensible, explica para qué.
- [ ] Si pide consentimiento, no está premarcado y se envía la versión.
- [ ] Si usa GPS, lo pide en el momento y tiene alternativa manual.
- [ ] Si es de máxima sensibilidad, cumple la sección 6.
- [ ] Datos de prueba ficticios.

## 12. Mantenimiento

Actualizar este documento cuando: se agregue una pantalla o dato personal nuevo, se defina la política de conservación, el backend implemente eliminación o exportación de datos, se integre un servicio de terceros, o se redacte el aviso de privacidad definitivo.
