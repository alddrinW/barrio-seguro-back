# HU-012: Solicitudes Ciudadanas de Mejoras de Infraestructura y Respaldo Vecinal con Generación Documental

## 1. Metadatos
- **Código:** HU-012
- **Módulo:** Módulo 6: Comunidad y Participación
- **Requerimientos Vinculados:** RF-37
- **Prioridad:** Media-Alta (Fase 2)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como vecino verificado o líder barrial,
quiero registrar solicitudes comunitarias de mejoras de infraestructura urbana (reductores de velocidad, señalización vial, luminarias, bacheo, mantenimiento de parques) y sumar respaldos/firmas de otros vecinos verificados, para que el sistema genere automáticamente un documento formal respaldado con firmas digitales para ser presentado ante la autoridad competente (Municipio u Obras Públicas),
para canalizar eficazmente las obras necesarias ante el gobierno local con evidencia ciudadana organizada.

## 3. Contexto de Negocio Justificado
Muchas peticiones vecinales ante los municipios son archivadas por falta de sustento o firmas que demuestren que es una necesidad colectiva y no el capricho de una sola persona. Este módulo permite que un vecino proponga una mejora, otros vecinos verificados del sector sumen su respaldo digital (1 firma por vecino verificado), y una vez alcanzado el umbral fijado, el sistema compile un expediente técnico estructurado con firmas, cédulas y coordenadas para sustentar el pedido oficial.

## 4. Precondiciones
- El creador y los vecinos que respaldan la solicitud deben ser usuarios `VECINO_VERIFICADO` del sector.
- La solicitud debe contar con coordenadas de localización exacta de la obra requerida.
- Cada vecino solo puede respaldar una vez una solicitud específica.

## 5. Flujo Principal (Happy Path)
1. El vecino envía una petición `POST /api/infrastructure/requests` indicando: `title`, `description`, `category` (`REDUCTOR_VELOCIDAD`, `SENALIZACION_VIAL`, `ILUMINACION_PUBLICA`, `BACHEO_ASFALTO`, `PARQUE_AREA_VERDE`, `OTRO`), `latitude`, `longitude`, `targetSignaturesGoal` (meta de firmas, ej. 50 respaldos) y fotos de referencia.
2. El sistema valida los datos con Zod, crea el registro `InfrastructureRequest` en estado `RECOLECTANDO_FIRMAS` y genera el primer respaldo automáticamente del creador.
3. Los vecinos del sector visualizan la petición en la app y suman su firma digital enviando `POST /api/infrastructure/requests/:id/endorse`.
4. El backend registra la adhesión en `InfrastructureEndorsement` e incrementa el contador de firmas.
5. Al alcanzar la meta de respaldos (o por cierre de la directiva), la directiva envía una petición a `POST /api/infrastructure/requests/:id/generate-dossier`.
6. El sistema genera el pliego formal (datos del sector, justificación técnica, coordenadas WGS84, lista de respaldos con nombres, cédulas y fecha de firma) listo para descarga o derivación municipal.
7. El estado transiciona a `DOCUMENTO_GENERADO` o `PRESENTADO_MUNICIPIO`.

## 6. Flujos Alternativos y Excepciones
- **FA-01 (Intento de Respaldo Duplicado):** Si un vecino intenta firmar dos veces la misma solicitud, el backend rechaza la acción con HTTP 409 Conflict.
- **FA-02 (Respaldo de Vecino de Otro Sector):** Solo los vecinos que habitan en el sector donde se ejecutará la obra pueden respaldar; usuarios de otros barrios son rechazados con HTTP 403 Forbidden.
- **FA-03 (Generación Anticipada del Expediente):** Si la directiva necesita radicar el documento con urgencia sin esperar a la meta completa, el Presidente puede forzar la generación del documento con las firmas acumuladas hasta la fecha.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Registro de solicitud de reductor de velocidad con recolección de firmas
  Dado que un vecino verificado solicita la instalación de un reductor de velocidad
  Y fija una meta de 30 respaldos vecinales en coordenadas (-0.2104, -78.4891)
  Cuando procesa la petición POST a "/api/infrastructure/requests"
  Entonces el sistema responde con código HTTP 201
  Y la solicitud queda en estado "RECOLECTANDO_FIRMAS" con 1 respaldo inicial.

Escenario: Adhesión o respaldo vecinal exitoso
  Dado que una solicitud de infraestructura tiene 25 firmas acumuladas
  Y un vecino verificado del sector que no ha firmado decide respaldarla
  Cuando envía POST a "/api/infrastructure/requests/:id/endorse"
  Entonces el sistema responde con HTTP 200
  Y el conteo de respaldos se incrementa a 26.

Escenario: Generación del documento formal para el Municipio
  Dado que una solicitud alcanzó la meta de 30 firmas comunitarias
  Cuando la directiva envía POST a "/api/infrastructure/requests/:id/generate-dossier"
  Entonces el sistema genera el expediente estructurado con identificador de radicación
  Y el estado de la solicitud transiciona a "DOCUMENTO_GENERADO".
```

## 8. Reglas de Negocio e Invariantes
- **RN-37.1:** Cada vecino verificado tiene derecho a un solo respaldo por solicitud de infraestructura (`@@unique([requestId, userId])`).
- **RN-37.2:** Las firmas solo provienen de residentes verificados del sector involucrado.
- **RN-37.3:** El expediente generado contiene los datos indispensables para validez legal ante las municipalidades locales.

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Creación de Solicitud de Infraestructura
- **Ruta:** `POST /api/infrastructure/requests`
- **Headers:** `Authorization: Bearer <token_vecino>`
- **Request Body:**
```json
{
  "sectorId": "7a6a31ce-aeab-4274-afd9-a034d856b960",
  "title": "Instalación de reductor de velocidad frente a Escuela República de México",
  "description": "Vehículos circulan a exceso de velocidad en zona escolar por la Calle Lugo. Se requiere reductor tipo resalto y señalización horizontal.",
  "category": "REDUCTOR_VELOCIDAD",
  "latitude": -0.2112,
  "longitude": -78.4880,
  "signaturesGoal": 40,
  "mediaUrls": [
    "https://storage.barrioseguro.ec/infra/lugo-escuela-01.webp"
  ]
}
```
- **Response Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "requestId": "inf-9988-1122-3344",
    "title": "Instalación de reductor de velocidad frente a Escuela República de México",
    "category": "REDUCTOR_VELOCIDAD",
    "signaturesGoal": 40,
    "currentSignatures": 1,
    "status": "RECOLECTANDO_FIRMAS",
    "createdAt": "2026-11-28T19:10:00.000Z"
  },
  "message": "Solicitud de mejora registrada. Recolección de firmas comunitarias iniciada."
}
```

### 9.2 Endpoint de Generación de Documento Formal
- **Ruta:** `POST /api/infrastructure/requests/:id/generate-dossier`
- **Response Exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "requestId": "inf-9988-1122-3344",
    "dossierNumber": "PLIEGO-INFRA-2026-008",
    "totalSignaturesCollected": 42,
    "dossierUrl": "https://storage.barrioseguro.ec/dossiers/pliego-infra-2026-008.pdf",
    "generatedAt": "2026-11-28T19:15:00.000Z"
  },
  "message": "Expediente oficial generado con 42 firmas de vecinos verificados."
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Listado de causas de mejora comunitaria con barra de progreso de firmas.
2. **Endorsing Action:** Botón interactivo "Respaldar Solicitud" con confirmación de firma cívica.
3. **Endorsed State:** Estado del botón cambia a "Has respaldado esta petición" con check sobrio.
4. **Goal Reached Banner:** Alerta visual informando que se alcanzó la meta de respaldos comunitarios.
5. **Dossier Ready View:** Ficha oficial lista para descarga en formato PDF formal con sello del barrio.
6. **Empty State:** "No hay solicitudes de obras o mejoras en curso para este sector".
7. **Municipal Follow-Up:** Registro del oficio de ingreso en ventanilla municipal y número de radicado.

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `POST /api/infrastructure/requests`
- `GET /api/infrastructure/requests`
- `GET /api/infrastructure/requests/:id`
- `POST /api/infrastructure/requests/:id/endorse`
- `POST /api/infrastructure/requests/:id/generate-dossier` (`PRESIDENTE`, `DIRECTIVA`)

### 10.2 Modelos Prisma
- **`InfrastructureRequest`**: `id`, `sectorId`, `createdById`, `title`, `description`, `category`, `latitude`, `longitude`, `mediaUrls` (Json), `signaturesGoal`, `currentSignaturesCount`, `status` (`RECOLECTANDO_FIRMAS`, `META_ALCANZADA`, `DOCUMENTO_GENERADO`, `PRESENTADO_MUNICIPIO`, `OBRA_ATENDIDA`), `dossierUrl`, `createdAt`.
- **`InfrastructureEndorsement`**: `id`, `requestId`, `userId`, `endorsedAt`, `@@unique([requestId, userId])`.

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Pruebas contra base de datos PostgreSQL real comprobando que no existan firmas duplicadas.
- **Casos Validados:** Creación de solicitud de infraestructura; adición de respaldos vecinales; validación de unicidad `@@unique([requestId, userId])`; compilación de expediente y cambio de estado.
- **Limpieza:** Ejecución limpia sin dejar scripts de prueba en disco.
