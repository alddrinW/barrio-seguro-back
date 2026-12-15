# HU-003: Creación, Tipificación y Geolocalización de Reportes con Evidencia Multimedia

## 1. Metadatos
- **Código:** HU-003
- **Módulo:** Módulo 2: Reportes de Incidentes
- **Requerimientos Vinculados:** RF-08, RF-09, RF-10, RF-11, RF-14
- **Prioridad:** Alta (Crítica para Fase 1)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como vecino verificado de un barrio,
quiero crear un reporte de incidente categorizado (seguridad, vialidad, servicios, convivencia, emergencia, otros) con ubicación espacial automática, descripción fáctica, nivel de urgencia y anexos multimedia opcionales (o de forma anónima si el caso es sensible),
para alertar de manera estructurada a mi comunidad y directiva sin exponerme a riesgos personales.

## 3. Contexto de Negocio Justificado
Los avisos informales suelen carecer de coordenadas exactas, lo que demora la respuesta de las brigadas o patrullas. Además, muchas denuncias de microtráfico o violencia no se realizan por temor a represalias de vecinos conflictivos. El sistema provee un formulario estructurado con cálculo de coordenadas WGS84, adjuntos multimedia validados, clasificación por severidad y opción anónima garantizada por el backend.

## 4. Precondiciones
- El usuario emisor debe ser un `VECINO_VERIFICADO`, `DIRECTIVA` o `PRESIDENTE` con cuenta activa.
- La geolocalización debe corresponder a coordenadas válidas dentro del perímetro del sector o zonas adyacentes.
- Los archivos multimedia adjuntos no deben exceder 10MB individualmente.

## 5. Flujo Principal (Happy Path)
1. El vecino envía una petición `POST /api/incidents` indicando: `title`, `description`, `category` (`SEGURIDAD`, `VIALIDAD`, `SERVICIOS`, `CONVIVENCIA`, `EMERGENCIA`, `OTRO`), `urgency` (`INFORMATIVO`, `IMPORTANTE`, `EMERGENCIA`), `latitude`, `longitude`, `isAnonymous` (booleano) y arreglo opcional de URLs multimedia.
2. El sistema valida el schema con Zod y aplica el filtro de negocio RN-03 (prohibición de acusaciones nominativas o difamatorias en la descripción).
3. Si `isAnonymous` es verdadero, el backend oculta los datos de identidad del denunciante en las vistas públicas y directivas ordinarias.
4. El reporte se crea en estado inicial `RECIBIDO` (o pasa a difusión directa si es `EMERGENCIA` según RN-02).
5. El sistema genera un código de seguimiento alfanumérico (ej. `REP-2026-0045`) y responde con HTTP 201 Created.
6. El incidente queda indexado para ser consultado en mapa OpenStreetMap (`GET /api/incidents/geojson`) y en lista paginada (`GET /api/incidents`).

## 6. Flujos Alternativos y Excepciones
- **FA-01 (Infracción de RN-03 - Acusaciones Nominativas):** Si el texto incluye patrones de difamación directa o números de cédula acusatorios, el sistema rechaza la solicitud con HTTP 422 Unprocessable Entity indicando redactar los hechos objetivamente.
- **FA-02 (Archivos Multimedia No Permitidos RF-09):** Si un adjunto excede el límite de tamaño o no es un formato permitido (JPEG, PNG, WebP, MP3, AAC, MP4), se rechaza con HTTP 415 Unsupported Media Type.
- **FA-03 (Reporte con Urgencia de Emergencia RF-10 / RN-02):** Si la urgencia es `EMERGENCIA`, el sistema activa el flujo prioritario de notificación inmediata (HU-005) sin esperar validación directiva previa.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Creación exitosa de reporte ordinario con geolocalización y fotos
  Dado que un vecino verificado emite un reporte de "VIALIDAD" con urgencia "IMPORTANTE"
  Y adjunta coordenadas válidas (-0.2104, -78.4891) y 2 fotografías de un bache profundo
  Cuando procesa la petición POST a "/api/incidents"
  Entonces el sistema responde con código HTTP 201
  Y genera el código de reporte "REP-2026-XXXX" con estado inicial "RECIBIDO"
  Y queda disponible para la capa GeoJSON de OpenStreetMap.

Escenario: Creación de reporte sensible anónimo
  Dado que un vecino desea reportar consumo sospechoso de sustancias en un parque comunal
  Y marca la opción "isAnonymous: true"
  Cuando envía la petición POST a "/api/incidents"
  Entonces el sistema responde con HTTP 201
  Y en las consultas públicas y comunitarias el campo "author" se visualiza como "Anónimo"
  Y el ID del vecino emisor permanece protegido en el backend.

Escenario: Rechazo de reporte por coordenadas fuera de rango
  Dado que un usuario envía una latitud inválida de 150.0
  Cuando el endpoint procesa la validación Zod
  Entonces el sistema retorna código HTTP 400 Bad Request
  Y el reporte no es insertado en la base de datos.
```

## 8. Reglas de Negocio e Invariantes
- **RN-01:** Solo vecinos verificados pueden publicar reportes visibles en el barrio.
- **RN-03:** Los reportes describen hechos y no acusan: no pueden publicar nombres propios ni fotos de presuntos responsables.
- **RN-12:** Los reportes nunca se borran; quedan archivados para fines estadísticos e históricos.

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Creación de Reporte
- **Ruta:** `POST /api/incidents`
- **Headers:** `Authorization: Bearer <token_vecino>`
- **Request Body (JSON):**
```json
{
  "sectorId": "7a6a31ce-aeab-4274-afd9-a034d856b960",
  "title": "Bache de gran tamaño y falta de tapa de alcantarilla",
  "description": "En la intersección de Calle Madrid y Toledo se abrió un bache profundo y falta la tapa metálica. Riesgo para vehículos y peatones en horas de la noche.",
  "category": "VIALIDAD",
  "urgency": "IMPORTANTE",
  "latitude": -0.2115,
  "longitude": -78.4878,
  "isAnonymous": false,
  "mediaUrls": [
    "https://storage.barrioseguro.ec/reports/bache-01.webp",
    "https://storage.barrioseguro.ec/reports/bache-02.webp"
  ]
}
```
- **Response Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "a9c3d4e5-1234-5678-9abc-def012345678",
    "incidentCode": "REP-2026-0045",
    "title": "Bache de gran tamaño y falta de tapa de alcantarilla",
    "category": "VIALIDAD",
    "urgency": "IMPORTANTE",
    "status": "RECIBIDO",
    "isAnonymous": false,
    "authorName": "Carlos Mendoza",
    "latitude": -0.2115,
    "longitude": -78.4878,
    "mediaCount": 2,
    "createdAt": "2026-11-28T18:15:00.000Z"
  },
  "message": "Reporte registrado satisfactoriamente en el sistema barrial."
}
```

### 9.2 Endpoint de Consulta GeoJSON (RF-14)
- **Ruta:** `GET /api/incidents/geojson?sectorId=:id&category=VIALIDAD`
- **Response (200 OK):**
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [-78.4878, -0.2115]
      },
      "properties": {
        "id": "a9c3d4e5-1234-5678-9abc-def012345678",
        "incidentCode": "REP-2026-0045",
        "title": "Bache de gran tamaño y falta de tapa de alcantarilla",
        "category": "VIALIDAD",
        "urgency": "IMPORTANTE",
        "status": "RECIBIDO"
      }
    }
  ]
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Formulario limpio con categorías visuales y mapa interactivo para fijar el pin.
2. **Locating:** Detección automática de GPS del dispositivo con feedback visual sutil.
3. **Uploading Media:** Barra de progreso lineal para compresión y subida de fotos/audios.
4. **Success:** Pantalla de confirmación con código de ticket generado y botón "Ver en mapa".
5. **Empty State:** Filtro sin reportes muestra "No se registran incidentes activos en este sector".
6. **Error State:** Señalización en campo específico ante coordenadas inválidas o texto difamatorio.
7. **Offline Cached:** Indicador discreto "Reporte guardado en memoria local. Se enviará al recuperar conexión".

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `POST /api/incidents`
- `GET /api/incidents` (Paginación, filtros por sector, tipo, fecha y estado)
- `GET /api/incidents/:id`
- `GET /api/incidents/geojson` (RFC 7946)

### 10.2 Modelos Prisma
- **`IncidentAlert`**: `id`, `incidentCode`, `sectorId`, `userId`, `title`, `description`, `category` (`SEGURIDAD`, `VIALIDAD`, `SERVICIOS`, `CONVIVENCIA`, `EMERGENCIA`, `OTRO`), `urgency` (`INFORMATIVO`, `IMPORTANTE`, `EMERGENCIA`), `status` (`RECIBIDO`, `EN_REVISION`, `DERIVADO`, `ATENDIDO`, `CERRADO`), `isAnonymous`, `latitude`, `longitude`, `mediaUrls` (Json array), `createdAt`, `updatedAt`.

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Pruebas de integración con Supertest sobre PostgreSQL real.
- **Casos Validados:** Creación de incidentes con diferentes categorías y severidades; verificación de anonimato en respuestas para usuarios generales; exportación GeoJSON con validación de coordenadas WGS84.
- **Limpieza:** Ejecución en suite unificada sin scripts temporales persistentes.
