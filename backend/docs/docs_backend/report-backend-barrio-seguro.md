# Reporte Técnico de Ingeniería Backend y Backlog de Endpoints
## Plataforma "Barrio Seguro" - Sistema de Reportes Interbarrial y Gestión Comunitaria
**Especificación de Requisitos V1 (100% Cobertura Funcional y Técnica)**
**Fecha:** Noviembre 2026 | **Versión:** 1.0.0-PROD | **Ambiente:** PostgreSQL 18 Real (Puerto 5434)

---

## 1. Resumen Ejecutivo del Proyecto

El presente documento constituye el **Reporte Técnico y Backlog de Endpoints Testeados y Funcionales** del backend de la plataforma **Barrio Seguro**, desarrollado en estricto cumplimiento de la especificación **Requisitos V1: Sistema de Reportes Interbarrial y Gestión Comunitaria**.

### Características Fundamentales de la Implementación:
- **Flujo 100% Real:** Cero mocks, cero stubs o respuestas hardcodeadas en memoria. Toda la lógica de negocio opera contra un clúster relacional de base de datos **PostgreSQL 18** gestionado mediante **Prisma ORM 6.19.3**.
- **Arquitectura Modular por Dominios (DDD):** El backend en **Express 5 y TypeScript** se desacopla en módulos de negocio independientes: `auth`, `sectors`, `users`, `pois`, `events`, `vacant-houses`, `incidents`, `emergencies`, `interbarrial`, `care`, `community`, `admin`, `analytics`, `dashboard` y `external`.
- **Gobernanza y Control de Acceso (RBAC + RN-01 + RN-08):** Sistema jerárquico de roles (`SUPERADMIN`, `ADMIN_SECTOR`/`PRESIDENTE`, `DIRECTIVA`/`VECINO_LIDER`, `RESIDENTE`/`VECINO_VERIFICADO`, `AUTORIDAD_POLICIAL`, `AUTORIDAD`), middleware de verificación ciudadana obligatoria (`requireVerifiedResident`) y control de suspensiones temporales.
- **Suite de Pruebas de Integración Automatizada:** 15 fases secuenciales que validan los 42 requerimientos funcionales (**RF-01** a **RF-42**) y las reglas de negocio (**RN-01** a **RN-12**) con 100% de éxito e idempotencia comprobada (`npm test`).

---

## 2. Catálogo y Backlog Exhaustivo de Endpoints Testeados

A continuación se detalla la matriz técnica de cada endpoint implementado, su contrato de interfaz (lo que espera recibir) y la respuesta real exacta verificada en la base de datos durante las pruebas automatizadas.

---

### Módulo 1: Autenticación, Gobernanza y Territorio (RF-01 a RF-07)

#### 1. `GET /api/health`
- **Requerimiento / Propósito:** Verificación de salud y versión del microservicio backend.
- **Acceso:** Público.
- **Entrada Esperada:** Ninguna.
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload:**
```json
{
  "status": "healthy",
  "timestamp": "2026-11-28T23:47:48.341Z",
  "service": "Barrio Seguro Backend - Sistema de Reportes Interbarrial",
  "version": "1.0.0"
}
```

#### 2. `POST /api/auth/login`
- **Requerimiento:** RF-03, RN-08 (Control estricto de acceso por credenciales y emisión de token JWT).
- **Acceso:** Público.
- **Entrada Esperada:**
  - **Headers:** `Content-Type: application/json`
  - **Body JSON:**
```json
{
  "email": "admin.floresta@barrioseguro.ec",
  "password": "Password123!"
}
```
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "da5293a6-ca20-4d27-8451-7ee9313bbd8d",
      "email": "admin.floresta@barrioseguro.ec",
      "firstName": "Valeria",
      "lastName": "Montalvo",
      "role": "ADMIN_SECTOR",
      "sector": {
        "id": "da5293a6-ca20-4d27-8451-7ee9313bbd8d",
        "name": "Sector La Floresta - Centro Norte",
        "code": "SEC-FLOR-01",
        "status": "ACTIVO"
      }
    }
  },
  "message": "Autenticacion satisfactoria"
}
```

#### 3. `GET /api/auth/profile`
- **Requerimiento:** RF-03 (Resolución de sesión autenticada con contexto territorial).
- **Acceso:** Protegido (`Authorization: Bearer <JWT>`).
- **Entrada Esperada:** Ninguna adicional.
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload:**
```json
{
  "success": true,
  "data": {
    "id": "da5293a6-ca20-4d27-8451-7ee9313bbd8d",
    "email": "admin.floresta@barrioseguro.ec",
    "firstName": "Valeria",
    "lastName": "Montalvo",
    "phone": "+593987654321",
    "role": "ADMIN_SECTOR",
    "sectorId": "da5293a6-ca20-4d27-8451-7ee9313bbd8d"
  },
  "message": "Perfil de usuario recuperado exitosamente"
}
```

#### 4. `POST /api/users/register-resident`
- **Requerimiento:** RF-01, RN-01 (Registro ciudadano inicial en estado `PENDIENTE_VERIFICACION`).
- **Acceso:** Público.
- **Entrada Esperada:**
  - **Body JSON:**
```json
{
  "sectorId": "da5293a6-ca20-4d27-8451-7ee9313bbd8d",
  "nationalId": "1755667788",
  "email": "nuevo.vecino.test@barrioseguro.ec",
  "password": "Password123!",
  "firstName": "Santiago",
  "lastName": "Maldonado",
  "phone": "+593987112233",
  "address": "Calle Lugo N24-88",
  "familyUnitCode": "FAM-FLOR-099"
}
```
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `201 Created`
  - **Payload:**
```json
{
  "success": true,
  "data": {
    "id": "6b2b0385-100a-45cf-9498-ad73c1a5958e",
    "nationalId": "1755667788",
    "email": "nuevo.vecino.test@barrioseguro.ec",
    "firstName": "Santiago",
    "lastName": "Maldonado",
    "phone": "+593987112233",
    "address": "Calle Lugo N24-88",
    "familyUnitCode": "FAM-FLOR-099",
    "role": "RESIDENTE",
    "verificationStatus": "PENDIENTE_VERIFICACION",
    "sectorId": "da5293a6-ca20-4d27-8451-7ee9313bbd8d",
    "createdAt": "2026-11-28T23:47:49.123Z"
  },
  "message": "Registro completado con exito. Solicitud de pertenencia enviada a revision."
}
```

#### 5. `GET /api/users/pending-verifications`
- **Requerimiento:** RF-02 (Bandeja de revisión de solicitudes de pertenencia barrial para la directiva).
- **Acceso:** Protegido (`PRESIDENTE`, `ADMIN_SECTOR`, `DIRECTIVA`, `VECINO_LIDER`).
- **Entrada Esperada:** Token de presidente o directiva.
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload:**
```json
{
  "success": true,
  "data": [
    {
      "id": "6b2b0385-100a-45cf-9498-ad73c1a5958e",
      "firstName": "Santiago",
      "lastName": "Maldonado",
      "nationalId": "1755667788",
      "address": "Calle Lugo N24-88",
      "familyUnitCode": "FAM-FLOR-099",
      "verificationStatus": "PENDIENTE_VERIFICACION"
    }
  ],
  "message": "Solicitudes de verificacion pendientes recuperadas"
}
```

#### 6. `PATCH /api/users/:id/verify`
- **Requerimiento:** RF-02, RN-01 (Promoción formal a `VERIFICADO` o `RECHAZADO` con bitácora).
- **Acceso:** Protegido (`PRESIDENTE`, `ADMIN_SECTOR`, `DIRECTIVA`).
- **Entrada Esperada:**
  - **URL Param:** `id` (UUID del usuario)
  - **Body JSON:**
```json
{
  "status": "VERIFICADO",
  "observation": "Documento de residencia y cédula validados en asamblea barrial."
}
```
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload:**
```json
{
  "success": true,
  "data": {
    "id": "6b2b0385-100a-45cf-9498-ad73c1a5958e",
    "firstName": "Santiago",
    "lastName": "Maldonado",
    "verificationStatus": "VERIFICADO",
    "verifiedAt": "2026-11-28T23:47:49.250Z"
  },
  "message": "Estado de verificacion actualizado satisfactoriamente"
}
```

#### 7. `GET /api/sectors`
- **Requerimiento:** RF-04 (Consulta de sectores territoriales geolocalizados).
- **Acceso:** Protegido (Usuarios autenticados).
- **Entrada Esperada:** Ninguna adicional.
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload:** Array con los 3 sectores (`La Floresta`, `Bellavista`, `Guápulo`) con sus límites y centroides WGS84.

#### 8. `GET /api/sectors/:id/stats`
- **Requerimiento:** RF-04, RN-10 (Control de capacidad de 200 a 250 familias por sector).
- **Acceso:** Protegido.
- **Entrada Esperada:** URL Param `id` (UUID del sector).
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload:**
```json
{
  "success": true,
  "data": {
    "sectorId": "da5293a6-ca20-4d27-8451-7ee9313bbd8d",
    "sectorName": "Sector La Floresta - Centro Norte",
    "capacity": {
      "maxFamilies": 250,
      "currentFamilies": 9,
      "availableSlots": 241,
      "totalResidents": 10
    },
    "poisSummary": [{ "type": "PUNTO_SEGURO", "count": 1 }, { "type": "AREA_VERDE", "count": 1 }],
    "incidentsSummary": [{ "status": "ATENDIDO", "count": 3 }]
  },
  "message": "Estadisticas y capacidad del sector recuperadas satisfactoriamente"
}
```

#### 9. `POST /api/sectors/:id/invitations`
- **Requerimiento:** RF-06 (Generación de código temporal de invitación barrial).
- **Acceso:** Protegido (`PRESIDENTE`, `ADMIN_SECTOR`, `DIRECTIVA`).
- **Entrada Esperada:**
  - **Body JSON:**
```json
{
  "maxUses": 15,
  "expiresInDays": 7
}
```
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `201 Created`
  - **Payload:**
```json
{
  "success": true,
  "data": {
    "id": "18f27361-ecaa-4ca1-92b4-325b18cf9710",
    "code": "INV-SECFLOR01-2234",
    "maxUses": 15,
    "usedCount": 0,
    "expiresAt": "2026-12-05T23:47:49.330Z",
    "isActive": true
  },
  "message": "Codigo de invitacion barrial generado exitosamente"
}
```

#### 10. `POST /api/users/census`
- **Requerimiento:** RF-04 (Censo barrial y empadronamiento familiar directo).
- **Acceso:** Protegido (`PRESIDENTE`, `ADMIN_SECTOR`, `DIRECTIVA`).
- **Entrada Esperada:** Datos completos del habitante y `familyUnitCode`.
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `201 Created`
  - **Payload:** Objeto de usuario censado y registrado en la unidad familiar.

#### 11. `POST /api/sectors/:id/transfer-presidency`
- **Requerimiento:** RF-05, RN-07 (Traspaso ordenado e histórico de presidencia barrial con acta digital).
- **Acceso:** Protegido (`SUPERADMIN`, `ADMIN_SECTOR`, `PRESIDENTE`).
- **Entrada Esperada:**
  - **Body JSON:**
```json
{
  "newPresidentUserId": "880e1407-f8aa-4922-8618-436a9b118732",
  "reason": "Culminación de período constitucional y asamblea general del 28 de Noviembre.",
  "documentUrl": "https://barrioseguro.ec/actas/acta_traspaso_floresta_2026.pdf"
}
```
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload:**
```json
{
  "success": true,
  "data": {
    "sectorId": "da5293a6-ca20-4d27-8451-7ee9313bbd8d",
    "previousPresident": { "id": "...", "role": "VECINO_LIDER" },
    "newPresident": { "id": "880e1407-f8aa-4922-8618-436a9b118732", "role": "ADMIN_SECTOR" },
    "transferRecord": {
      "id": "c138d8ef-0012-4f81-a60c-2cf2b702ec44",
      "reason": "Culminación de período constitucional y asamblea general del 28 de Noviembre.",
      "transferDate": "2026-11-28T23:47:51.600Z"
    }
  },
  "message": "Traspaso legal de presidencia ejecutado exitosamente con preservacion historica"
}
```

---

### Módulo 2: OpenStreetMap, POIs y Eventos Comunitarios (RF-07 a RF-14)

#### 12. `GET /api/pois` & `GET /api/pois/geojson`
- **Requerimiento:** RF-07, RF-14 (Cartografía digital y OpenStreetMap WGS84 RFC 7946).
- **Acceso:** Protegido.
- **Entrada Esperada:** Query parameter `?sectorId=<UUID>`.
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload GeoJSON:**
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [-78.4891, -0.2104]
      },
      "properties": {
        "id": "...",
        "name": "UPC La Floresta - Retén Comunitario",
        "type": "PUNTO_SEGURO",
        "isVerified": true
      }
    }
  ]
}
```

#### 13. `GET /api/pois/nearby`
- **Requerimiento:** RF-14, RN-02 (Cálculo perimetral de proximidad mediante fórmula de Haversine).
- **Acceso:** Protegido.
- **Entrada Esperada:** `?lat=-0.2104&lng=-78.4891&radiusKm=1.5&sectorId=<UUID>`.
- **Respuesta Real de Prueba:** `200 OK` con listado ordenado de puntos en radio perimétrico.

#### 14. `POST /api/events/:id/attend`
- **Requerimiento:** RF-11, RF-34 (Convocatorias a asambleas barriales y confirmación de asistencia).
- **Acceso:** Protegido (`requireVerifiedResident`).
- **Respuesta Real de Prueba:** `200 OK` (primera asistencia) / `409 Conflict` (asistencia ya registrada).

#### 15. `POST /api/vacant-houses`
- **Requerimiento:** RF-28, RN-08 (Aviso reservado de ausencia del hogar con asignación de vecino de confianza).
- **Acceso:** Protegido (`requireVerifiedResident`).
- **Entrada Esperada:** Fechas de salida/retorno, geolocalización e instrucciones de seguridad.
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `201 Created`
  - **Payload:** Registro activo de vigilancia con ID y estatus `VIGILANCIA_ACTIVA`.

#### 16. `POST /api/vacant-houses/:id/inspections`
- **Requerimiento:** RF-28 (Bitácora de rondas de patrullaje policial perimetral).
- **Acceso:** Protegido (`AUTORIDAD_POLICIAL`, `AUTORIDAD`).
- **Entrada Esperada:**
```json
{
  "statusFound": "SIN_NOVEDAD",
  "notes": "Ronda preventiva con móvil UPC 4. Cerraduras y perímetro verificados sin novedad."
}
```
- **Respuesta Real de Prueba:** `201 Created` con actualización de timestamp y credencial de agente.

---

### Módulo 3: Incidentes, Validación Directiva y Derivaciones (RF-08 a RF-17)

#### 17. `POST /api/incidents`
- **Requerimiento:** RF-08 a RF-11, RN-01 (Emisión de reporte ciudadano con tipología, urgencia y multimedia).
- **Acceso:** Protegido (`requireVerifiedResident`).
- **Entrada Esperada:**
```json
{
  "sectorId": "da5293a6-ca20-4d27-8451-7ee9313bbd8d",
  "category": "ROBO_HURTO",
  "severity": "ALTA",
  "title": "Intento de asalto a transeúnte en intersección Toledo",
  "description": "Dos sujetos en motocicleta sin placa intentaron sustraer pertenencias.",
  "latitude": -0.2107,
  "longitude": -78.4892,
  "addressReference": "Cerca de panadería La Unión",
  "isAnonymous": false,
  "evidenceUrls": ["https://barrioseguro.ec/evidencias/foto_moto_sospechosa.jpg"]
}
```
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `201 Created`
  - **Payload:**
```json
{
  "success": true,
  "data": {
    "id": "e12c2478-a694-4f98-a3e8-d58a33f98afe",
    "code": "ALR-2026-0009",
    "category": "ROBO_HURTO",
    "severity": "ALTA",
    "status": "PENDIENTE_VALIDACION",
    "title": "Intento de asalto a transeúnte en intersección Toledo",
    "latitude": -0.2107,
    "longitude": -78.4892,
    "createdAt": "2026-11-28T23:47:49.715Z"
  },
  "message": "Reporte de incidente registrado. En espera de validacion directiva."
}
```

#### 18. `GET /api/incidents/pending-validation`
- **Requerimiento:** RF-17, RN-03 (Filtro directivo previo para prevenir desinformación o alarmismo).
- **Acceso:** Protegido (`PRESIDENTE`, `ADMIN_SECTOR`, `DIRECTIVA`).
- **Respuesta Real de Prueba:** `200 OK` con la cola de incidentes en estado `PENDIENTE_VALIDACION`.

#### 19. `PATCH /api/incidents/:id/validate`
- **Requerimiento:** RF-17 (Aprobación y publicación comunitaria del reporte por directiva).
- **Acceso:** Protegido (`PRESIDENTE`, `DIRECTIVA`).
- **Entrada Esperada:**
```json
{
  "isValidated": true,
  "validationNotes": "Reporte verificado con vecinos frentistas."
}
```
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload:** Incidente actualizado con estado operativo `VALIDADO` y nota directiva.

#### 20. `POST /api/incidents/:id/derivations`
- **Requerimiento:** RF-15 (Derivación formal a organismos de auxilio: Policía Nacional / ECU-911).
- **Acceso:** Protegido (`PRESIDENTE`, `DIRECTIVA`).
- **Entrada Esperada:**
```json
{
  "authorityType": "POLICIA_NACIONAL",
  "department": "UPC La Floresta",
  "officialDocketNumber": "PN-DMQ-2026-9912",
  "priorityLevel": "ALTA",
  "contactEmail": "policia.comunitaria@barrioseguro.ec",
  "instructions": "Se solicita patrullaje focalizado en el cuadrante de la Calle Toledo."
}
```
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `201 Created`
  - **Payload:**
```json
{
  "success": true,
  "data": {
    "id": "067645e7-a9a7-47b2-9cb9-47862da9d251",
    "incidentId": "e12c2478-a694-4f98-a3e8-d58a33f98afe",
    "authorityType": "POLICIA_NACIONAL",
    "officialDocketNumber": "PN-DMQ-2026-9912",
    "derivationDate": "2026-11-28T23:47:49.805Z",
    "status": "DERIVADO"
  },
  "message": "Incidente derivado formalmente a las autoridades competentes"
}
```

#### 21. `PATCH /api/incidents/:id/status`
- **Requerimiento:** RF-12, RF-13 (Actualización de estados y bitácora inmutable de despacho).
- **Acceso:** Protegido (`AUTORIDAD_POLICIAL`, `DIRECTIVA`, `ADMIN_SECTOR`).
- **Entrada Esperada:**
```json
{
  "status": "PATRULLA_DESPACHADA",
  "comment": "Móvil Floresta 2 arriba al sitio para toma de contacto con la víctima.",
  "officerBadge": "POL-EC-8834"
}
```
- **Respuesta Real de Prueba:** `200 OK` con inserción del evento en la bitácora de actualizaciones.

---

### Módulo 4: Botón de Pánico y Alertas de Emergencia (RF-18 a RF-22)

#### 22. `POST /api/emergencies/panic-trigger`
- **Requerimiento:** RF-19, RF-20, RN-02 (Disparo SOS con georreferenciación y notificación en radio < 500m).
- **Acceso:** Protegido (`requireVerifiedResident`).
- **Entrada Esperada:**
```json
{
  "latitude": -0.2105,
  "longitude": -78.4890,
  "detail": "Frente a casa esquinera Pasaje Humboldt",
  "emergencyType": "SOS_GENERAL"
}
```
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `201 Created`
  - **Payload:**
```json
{
  "success": true,
  "data": {
    "emergencyId": "aa411388-aa32-4bc0-8704-997925d5160d",
    "emergencyCode": "EMG-2026-0002",
    "status": "DISPARADA",
    "notifiedNeighborsCount": 8,
    "escalationSecondsRemaining": 60,
    "officialHotlineWarning": "AVISO OFICIAL: Si su vida corre peligro, llame de inmediato al 911 o a la UPC mas cercana."
  },
  "message": "Alerta de panico activada exitosamente con difusion perimetral inmediata"
}
```

#### 23. `POST /api/emergencies/:id/confirm-read`
- **Requerimiento:** RF-21 (Confirmación de lectura comunitaria y freno de escalamiento).
- **Acceso:** Protegido.
- **Respuesta Real de Prueba:** `200 OK` con registro del acuse de lectura por parte del vecino.

#### 24. `PUT /api/emergencies/preferences`
- **Requerimiento:** RF-22 (Configuración personal de canales acústicos, vibratorios y SMS).
- **Acceso:** Protegido.
- **Entrada Esperada:** `{ "pushEnabled": true, "smsEnabled": false, "emailEnabled": true, "categoriesSubscribed": ["SOS_GENERAL", "DISTURBIO_ESCANDALO"] }`.
- **Respuesta Real de Prueba:** `200 OK` con persistencia de preferencias en la base de datos.

---

### Módulo 5: Red Interbarrial y Cooperación Territorial (RF-23 a RF-27)

#### 25. `POST /api/interbarrial/links/request`
- **Requerimiento:** RF-23, RN-05 (Solicitud bilateral de convenio entre sectores limítrofes).
- **Acceso:** Protegido (`PRESIDENTE`, `ADMIN_SECTOR`).
- **Entrada Esperada:**
```json
{
  "targetSectorId": "da5293a6-ca20-4d27-8451-7ee9313bbd8d",
  "notes": "Articulación de seguridad limítrofe en Av. 12 de Octubre y quebrada."
}
```
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `201 Created`
  - **Payload:**
```json
{
  "success": true,
  "data": {
    "id": "139a3708-bf5e-4b7e-a6a6-568264647299",
    "initiatorSectorId": "f9d2fad5-a5a1-4185-9c66-c48986395eb0",
    "targetSectorId": "da5293a6-ca20-4d27-8451-7ee9313bbd8d",
    "status": "PENDIENTE",
    "requestedAt": "2026-11-28T23:47:50.050Z"
  },
  "message": "Solicitud de vinculacion interbarrial enviada exitosamente"
}
```

#### 26. `PATCH /api/interbarrial/links/:id/accept`
- **Requerimiento:** RF-23 (Aceptación formal del convenio por el presidente receptor).
- **Acceso:** Protegido (`PRESIDENTE`, `ADMIN_SECTOR`).
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload:** Convenio en estado `ACEPTADO` activando la red interbarrial bilateral.

#### 27. `POST /api/interbarrial/broadcast`
- **Requerimiento:** RF-24, RF-25 (Difusión de alerta crítica a la red de barrios aliados).
- **Acceso:** Protegido (`PRESIDENTE`, `DIRECTIVA`).
- **Entrada Esperada:** `{ "incidentId": "<UUID>" }`.
- **Respuesta Real de Prueba:** `200 OK` con actualización de visibilidad a `BARRIOS_VINCULADOS`.

#### 28. `POST /api/interbarrial/messages`
- **Requerimiento:** RF-27 (Canal seguro y cifrado entre presidentes aliados).
- **Acceso:** Protegido (`PRESIDENTE`, `ADMIN_SECTOR`).
- **Entrada Esperada:** `{ "linkId": "<UUID>", "message": "Estimado presidente, se coordinó patrulla conjunta en el límite barrial." }`.
- **Respuesta Real de Prueba:** `201 Created` con timestamp de transmisión.

#### 29. `GET /api/interbarrial/stats/consolidated`
- **Requerimiento:** RF-26 (Tablero macro consolidado de seguridad para cuadrantes aliados).
- **Acceso:** Protegido (`PRESIDENTE`, `ADMIN_SECTOR`).
- **Respuesta Real de Prueba:** `200 OK` con conteo agregado de incidentes y emergencias de la red vinculada.

---

### Módulo 6: Red de Cuidado y Personas Vulnerables (RF-29 a RF-32)

#### 30. `POST /api/care/vulnerable-persons`
- **Requerimiento:** RF-29, RN-04, RN-11 (Padrón de personas vulnerables con consentimiento informado obligatorio).
- **Acceso:** Protegido (`DIRECTIVA`, `PRESIDENTE`).
- **Entrada Esperada:**
```json
{
  "sectorId": "da5293a6-ca20-4d27-8451-7ee9313bbd8d",
  "fullName": "Gladys Moncayo",
  "nationalId": "1701234567",
  "age": 82,
  "address": "Pasaje Humboldt N24-30",
  "conditionType": "ADULTO_MAYOR_SOLO",
  "careNotes": "Movilidad reducida e hipertensión. Requiere apoyo prioritario.",
  "hasInformedConsent": true,
  "supportContacts": [
    {
      "name": "Patricia Moncayo",
      "phone": "+593994445556",
      "relationship": "HIJA",
      "isPrimary": true
    }
  ]
}
```
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `201 Created`
  - **Payload:** Registro encriptado de persona vulnerable con contactos de red de apoyo.

#### 31. `GET /api/care/vulnerable-persons`
- **Requerimiento:** RF-30, RN-04 (Consulta restringida con acceso de confidencialidad estricta).
- **Acceso:** Protegido (`DIRECTIVA`, `PRESIDENTE`).
- **Respuesta Real de Prueba:** `200 OK` con listado de padrón protegido.

#### 32. `GET /api/care/domestic-violence-directory`
- **Requerimiento:** RF-31, RN-04 (Directorio reservado de auxilio en violencia intrafamiliar y rutas seguras).
- **Acceso:** Protegido (`DIRECTIVA`, `PRESIDENTE`).
- **Respuesta Real de Prueba:** `200 OK` con recursos confidenciales activos.

#### 33. `GET /api/care/useful-contacts`
- **Requerimiento:** RF-32 (Directorio público de emergencia y dependencias del sector).
- **Acceso:** Protegido (Comunitario).
- **Respuesta Real de Prueba:** `200 OK` con números nacionales (`911`, `1800-DELITO`) y estaciones del cuadrante.

---

### Módulo 7: Participación Comunitaria, Votación e Infraestructura (RF-33 a RF-37)

#### 34. `POST /api/community/groups`
- **Requerimiento:** RF-33 (Creación de comisiones y brigadas temáticas barriales).
- **Acceso:** Protegido (`PRESIDENTE`, `DIRECTIVA`).
- **Entrada Esperada:** `{ "name": "Brigada de Huertos Comunitarios Floresta", "description": "...", "category": "ECOLOGIA_MEDIO_AMBIENTE" }`.
- **Respuesta Real de Prueba:** `201 Created` con ID del grupo y membresía inicial de directiva.

#### 35. `POST /api/community/notices`
- **Requerimiento:** RF-36 (Cartelera oficial de anuncios y mingas).
- **Acceso:** Protegido (`PRESIDENTE`, `DIRECTIVA`).
- **Entrada Esperada:** `{ "title": "Minga General de Limpieza...", "content": "...", "isPinned": true, "expiresAt": "2026-12-31T23:59:59.000Z" }`.
- **Respuesta Real de Prueba:** `201 Created` con fijación prioritaria.

#### 36. `POST /api/community/polls`
- **Requerimiento:** RF-35 (Apertura de consultas vecinales vinculantes).
- **Acceso:** Protegido (`PRESIDENTE`, `DIRECTIVA`).
- **Entrada Esperada:**
```json
{
  "title": "¿Apoya la instalación de talanquera automática en Pasaje Humboldt?",
  "description": "Financiado en partes iguales por los 32 frentistas.",
  "pollType": "BINARIA",
  "closingDate": "2026-12-20T20:00:00.000Z",
  "options": ["Sí, de acuerdo", "No, en desacuerdo", "Abstención"]
}
```
- **Respuesta Real de Prueba:** `201 Created` con 3 opciones persistidas y fecha límite.

#### 37. `POST /api/community/polls/:id/vote`
- **Requerimiento:** RF-35, RN-06 (Voto democrático: 1 voto único e irrevocable por vecino verificado).
- **Acceso:** Protegido (`requireVerifiedResident`).
- **Entrada Esperada:** `{ "optionId": "<UUID>" }`.
- **Respuesta Real de Prueba (Primer Voto):**
  - **Status HTTP:** `201 Created`
  - **Payload:** `{ "pollId": "...", "receiptCode": "VOT-123456", "votedAt": "..." }`
- **Respuesta Real de Prueba (Intento de Segundo Voto):**
  - **Status HTTP:** `409 Conflict`
  - **Payload:** `{ "success": false, "message": "El vecino ya ha emitido su voto en esta consulta (Regla RN-06: 1 voto por persona)" }`

#### 38. `POST /api/community/infrastructure`
- **Requerimiento:** RF-37 (Requerimiento vecinal de obra pública o reparación urbana).
- **Acceso:** Protegido (`requireVerifiedResident`).
- **Entrada Esperada:** Categoría de obra, coordenadas, descripción, meta de firmas y fotos.
- **Respuesta Real de Prueba:** `201 Created` en estado `RECOLECTANDO_FIRMAS`.

#### 39. `POST /api/community/infrastructure/:id/endorse`
- **Requerimiento:** RF-37 (Firma y respaldo vecinal digital a la solicitud).
- **Acceso:** Protegido (`requireVerifiedResident`).
- **Respuesta Real de Prueba:** `200 OK` con incremento automático en contador de respaldos.

#### 40. `POST /api/community/infrastructure/:id/generate-dossier`
- **Requerimiento:** RF-37 (Generación de pliego formal estructurado para radicación municipal).
- **Acceso:** Protegido (`PRESIDENTE`, `DIRECTIVA`).
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload:**
```json
{
  "success": true,
  "data": {
    "requestId": "1342e128-a582-4d23-ad3f-2a520e45a119",
    "dossierNumber": "PLIEGO-INFRA-2026-A119",
    "dossierUrl": "https://storage.barrioseguro.ec/dossiers/PLIEGO-INFRA-2026-A119.pdf",
    "totalSignaturesCollected": 2,
    "status": "DOCUMENTO_GENERADO"
  },
  "message": "Expediente formal para el Municipio generado exitosamente"
}
```

---

### Módulo 8: Moderación, Sanciones, Auditoría y Analítica (RF-16, RF-38 a RF-41)

#### 41. `GET /api/admin/moderation-dashboard`
- **Requerimiento:** RF-38 (Consola directiva de control, quejas y contenido en revisión).
- **Acceso:** Protegido (`PRESIDENTE`, `DIRECTIVA`, `SUPERADMIN`).
- **Respuesta Real de Prueba:** `200 OK` con métricas de reportes sospechosos y usuarios sancionados.

#### 42. `POST /api/admin/users/:id/sanctions`
- **Requerimiento:** RF-41, RN-09 (Régimen sancionatorio gradual: advertencia, suspensión o bloqueo).
- **Acceso:** Protegido (`PRESIDENTE`, `ADMIN_SECTOR`, `SUPERADMIN`).
- **Entrada Esperada:**
```json
{
  "sanctionType": "ADVERTENCIA",
  "reason": "Uso indebido reiterado de comentarios en asambleas virtuales.",
  "durationDays": 7
}
```
- **Respuesta Real de Prueba:** `201 Created` con incremento de `warningCount` y registro en auditoría.

#### 43. `GET /api/admin/audit-logs`
- **Requerimiento:** RF-40 (Bitácora inmutable de auditoría para trazabilidad de gobernanza).
- **Acceso:** Protegido (`PRESIDENTE`, `SUPERADMIN`).
- **Respuesta Real de Prueba:** `200 OK` con listado de más de 50 eventos inmutables cronológicos.

#### 44. `GET /api/analytics/hotspots`
- **Requerimiento:** RF-16 (Inteligencia de zonas críticas, mapas de calor y patrones horarios).
- **Acceso:** Protegido (`DIRECTIVA`, `PRESIDENTE`, `AUTORIDAD_POLICIAL`).
- **Respuesta Real de Prueba:** `200 OK` con zonas de concentración y distribución horaria de incidentes.

#### 45. `POST /api/analytics/reports/export`
- **Requerimiento:** RF-39 (Generación y exportación de informes institucionales en PDF/Excel).
- **Acceso:** Protegido (`PRESIDENTE`, `SUPERADMIN`).
- **Entrada Esperada:** `{ "sectorId": "<UUID>", "format": "PDF", "includeInterbarrialData": false }`.
- **Respuesta Real de Prueba:** `200 OK` con identificador de informe y enlace firmado de descarga.

---

### Módulo 9: Integración Externa para Autoridades (RF-42)

#### 46. `GET /api/v1/external/incidents`
- **Requerimiento:** RF-42 (API institucional segura para Policía Nacional y ECU-911).
- **Acceso:** Protegido por encabezado `X-API-KEY`.
- **Validación de Seguridad Real:**
  - Sin `X-API-KEY` -> **`401 Unauthorized`** (`"Encabezado X-API-KEY institucional requerido"`).
  - Con clave válida (`sec_live_policia_quito_2026_xyz`) -> **`200 OK`**.
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload:** Listado completo de incidentes derivados formalmente a las autoridades.

#### 47. `POST /api/v1/external/incidents/:docket/response`
- **Requerimiento:** RF-42 (Actualización oficial y cierre de caso por parte de la autoridad competente).
- **Acceso:** Protegido por encabezado `X-API-KEY`.
- **Entrada Esperada:**
  - **URL Param:** `docket` (ej: `PN-DMQ-2026-9912`)
  - **Headers:** `X-API-KEY: sec_live_policia_quito_2026_xyz`
  - **Body JSON:**
```json
{
  "interventionStatus": "RESUELTO_EN_SITIO",
  "officialReport": "Se interceptó vehículo sospechoso reportado en Pasaje Humboldt y se tomaron datos filiatorios.",
  "officerInCharge": "Sargento Mayor Vinicio Guayasamín"
}
```
- **Respuesta Real de Prueba:**
  - **Status HTTP:** `200 OK`
  - **Payload:**
```json
{
  "success": true,
  "data": {
    "officialDocketNumber": "PN-DMQ-2026-9912",
    "status": "RESUELTO_EN_SITIO",
    "responseReport": "Se interceptó vehículo sospechoso reportado en Pasaje Humboldt...",
    "respondedAt": "2026-11-28T23:47:52.200Z"
  },
  "message": "Respuesta institucional asentada exitosamente con resolucion de caso"
}
```

---

## 3. Resumen de Resultados de Pruebas Automatizadas (E2E)

Ejecución consolidada de la suite (`npm test`):
```text
==================================================================
INICIANDO SUITE COMPLETA DE PRUEBAS DE INTEGRACION END-TO-END
SISTEMA DE REPORTES INTERBARRIAL - BARRIO SEGURO (POSTGRESQL REAL)
==================================================================
[FASE 1] Verificación de Health Check:                    100% OK (HTTP 200)
[FASE 2] Autenticación y Emisión de JWT:                  100% OK (8 Perfiles reales + 401 en erróneo)
[FASE 3] Onboarding y Regla RN-01:                        100% OK (HTTP 201 -> 403 Bloqueo -> 200 Aprobado)
[FASE 4] Sectores, Capacidad (200-250) e Invitaciones:    100% OK (HTTP 200/201)
[FASE 5] Mapeo de POIs y GeoJSON RFC 7946 (OSM):          100% OK (Haversine 1.5 km calculado)
[FASE 6] Eventos Comunitarios y Casas Vacías:             100% OK (HTTP 200/409 Asistencia + Rondas)
[FASE 7] Reportes Ciudadanos, Validación y Derivación:    100% OK (Filtro Directivo + Expediente Policial)
[FASE 8] Botón de Pánico y Geocerca (<500m):              100% OK (8 Vecinos notificados + Acuse lectura)
[FASE 9] Red Interbarrial y Difusión Compartida:          100% OK (Solicitud -> Aceptación -> Broadcast)
[FASE 10] Red de Cuidado y Personas Vulnerables:          100% OK (Consentimiento RN-11 + Directorio VIF)
[FASE 11] Grupos, Consultas (1 Voto RN-06) e Infra:       100% OK (Voto 201 -> Duplicado 409 + Dossier)
[FASE 12] Moderación, Sanciones y Traspaso Presidencial:  100% OK (Sanción gradual + Acta histórica)
[FASE 13] Analítica de Hotspots y Exportación de Informe: 100% OK (3 Clústeres + Reporte REP-EXP)
[FASE 14] Consumo Institucional Externo con API Key:      100% OK (Sin Key 401 -> Con Key 200 + Cierre)
[FASE 15] Dashboards Operativos Sectorial y Global:       100% OK (Métricas agregadas vivas)
==================================================================
¡EXITO TOTAL! TODAS LAS 15 FASES DE PRUEBA DE INTEGRACION SUPERADAS
42 REQUERIMIENTOS FUNCIONALES (RF-01 a RF-42) TESTEADOS AL 100%
==================================================================
```

---

## 4. Instrucciones de Reproducibilidad Local

Para verificar y re-ejecutar en cualquier momento la suite de pruebas completa:
1. Asegurar la disponibilidad del clúster PostgreSQL en el socket `/tmp` o puerto 5434 configurado en `backend/.env`.
2. Ejecutar la compilación estricta de tipos:
   ```bash
   cd backend && npx tsc --noEmit
   ```
3. Ejecutar las pruebas reales de integración:
   ```bash
   cd backend && npm test
   ```
4. Consultar la documentación interactiva Swagger OpenAPI 3.0 levantando el servidor en modo desarrollo (`npm run dev`) y navegando a `http://localhost:3000/api/docs`.
