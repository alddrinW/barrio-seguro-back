# HU-009: Registro Confidencial de Personas Vulnerables, Red de Apoyo y Protocolos de Violencia Intrafamiliar

## 1. Metadatos
- **Código:** HU-009
- **Módulo:** Módulo 5: Prevención y Cuidado Comunitario
- **Requerimientos Vinculados:** RF-29, RF-30, RF-31, RF-32
- **Reglas de Negocio:** RN-04, RN-11
- **Requerimientos No Funcionales:** RNF-02, RNF-03
- **Prioridad:** Alta (Fase 2 y Fase 3)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como Presidente de barrio, miembro de la Directiva o familiar acreditado,
quiero registrar con consentimiento informado a personas en condición de vulnerabilidad (adultos mayores, personas con discapacidad o enfermedades severas) vinculándolas con su red de apoyo vecinal, y disponer de un módulo reservado de orientación y directorio especializado ante casos de violencia intrafamiliar,
para brindar auxilio prioritario y seguro en situaciones de emergencia garantizando la estricta confidencialidad de datos sensibles.

## 3. Contexto de Negocio Justificado
Durante incendios, sismos, desastres o contingencias comunitarias, los adultos mayores que viven solos y las personas con movilidad reducida son los más afectados si los brigadistas no saben en qué casa habitan ni a quién contactar. Por otra parte, la violencia intrafamiliar requiere una gestión de máxima reserva; exponer a la víctima en un chat vecinal incrementa el riesgo de agresión. Este módulo ofrece un registro cifrado y reservado accesible exclusivamente por la Directiva acreditada y contactos de apoyo (RN-04, RN-11).

## 4. Precondiciones
- El solicitante del registro debe contar con el consentimiento informado explícito de la persona vulnerable o de su tutor legal (RN-11).
- El acceso a estos expedientes está estrictamente restringido a los roles `PRESIDENTE` y `DIRECTIVA`.
- Los datos de condiciones médicas deben almacenarse cifrados en reposo.

## 5. Flujo Principal (Happy Path)
1. El directivo barrial o familiar autorizado envía una petición a `POST /api/care/vulnerable-persons` con: `fullName`, `nationalId`, `address`, `latitude`, `longitude`, `conditionType` (`ADULTO_MAYOR`, `DISCAPACIDAD_MOTRIZ`, `DISCAPACIDAD_VISUAL_AUDITIVA`, `CONDICION_MEDICA_CRITICA`, `OTRO`), `careNotes`, `hasInformedConsent` (`true`, RN-11) y `supportContacts` (lista de nombres, parentesco y teléfonos de auxilio, RF-30).
2. El sistema valida los datos con Zod, verifica la existencia de consentimiento informado y guarda el registro con banderas de estricta confidencialidad.
3. Si ocurre una contingencia en el cuadrante o se emite una alerta de pánico cercana, el sistema genera una señal prioritaria automática a los contactos de apoyo vinculados (RF-30).
4. En caso de violencia intrafamiliar, la directiva consulta la sección reservada en `GET /api/care/domestic-violence-directory` (RF-31) para orientar a la víctima con rutas seguras de atención (UPC de la Mujer, casas de acogida, juzgados, líneas 1800).
5. Se provee el directorio público de auxilio en `GET /api/care/useful-contacts` (RF-32) para todos los vecinos.

## 6. Flujos Alternativos y Excepciones
- **FA-01 (Falta de Consentimiento Informado RN-11):** Si el parámetro `hasInformedConsent` es falso o nulo, el backend rechaza inmediatamente la petición con HTTP 422 Unprocessable Entity indicando la obligación legal del consentimiento.
- **FA-02 (Violación de Confidencialidad RN-04 / RNF-03):** Si un vecino común o colaborador externo intenta acceder a `GET /api/care/vulnerable-persons`, el sistema retorna HTTP 403 Forbidden y asienta el intento de acceso no autorizado en `AuditLog`.
- **FA-03 (Actualización de Contactos de Apoyo RF-30):** El tutor o la directiva pueden actualizar los teléfonos de apoyo mediante `PUT /api/care/vulnerable-persons/:id/contacts` para garantizar que la red de auxilio esté siempre vigente.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Registro exitoso de adulto mayor con consentimiento y contactos de apoyo
  Dado que la Directiva registra a un adulto mayor con "hasInformedConsent: true"
  Y asocia dos contactos de apoyo con números telefónicos vigentes
  Cuando procesa la petición POST a "/api/care/vulnerable-persons"
  Entonces el sistema responde con código HTTP 201
  Y el registro queda encriptado en la base de datos con visibilidad restringida exclusiva a la Directiva.

Escenario: Rechazo de registro por falta de consentimiento informado (RN-11)
  Dado que se intenta ingresar un registro sin marcar consentimiento explícito
  Cuando envía la petición con "hasInformedConsent: false"
  Entonces el backend responde con código HTTP 422
  Y el registro no es creado en la base de datos.

Escenario: Bloqueo de acceso a módulo de violencia intrafamiliar para rol no autorizado (RN-04)
  Dado que un usuario con rol "VECINO_VERIFICADO" intenta acceder a expedientes reservados
  Cuando envía GET a "/api/care/vulnerable-persons"
  Entonces el sistema responde con código HTTP 403 Forbidden
  Y la bitácora de auditoría registra la denegación de acceso.
```

## 8. Reglas de Negocio e Invariantes
- **RN-04:** Los casos de violencia intrafamiliar y los datos de personas vulnerables son estrictamente confidenciales y solo los ve la directiva autorizada.
- **RN-11:** Registrar a una persona vulnerable requiere su consentimiento informado o el de su representante legal.
- **RNF-03:** Confidencialidad y segregación lógica absoluta en consultas de base de datos.

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Registro de Persona Vulnerable (RF-29, RF-30)
- **Ruta:** `POST /api/care/vulnerable-persons`
- **Headers:** `Authorization: Bearer <token_directiva>`
- **Request Body:**
```json
{
  "sectorId": "7a6a31ce-aeab-4274-afd9-a034d856b960",
  "fullName": "Rosa Elvira Guamán",
  "nationalId": "1701234567",
  "age": 82,
  "conditionType": "ADULTO_MAYOR",
  "address": "Pasaje Humboldt 120, Casa interior 2",
  "latitude": -0.2109,
  "longitude": -78.4885,
  "careNotes": "Movilidad reducida en pierna izquierda. Vive sola.",
  "hasInformedConsent": true,
  "supportContacts": [
    {
      "name": "Lucía Guamán (Hija)",
      "phone": "+593998123456",
      "relationship": "HIJA",
      "isPrimary": true
    },
    {
      "name": "Pedro Alarcón (Vecino colindante)",
      "phone": "+593992345678",
      "relationship": "VECINO",
      "isPrimary": false
    }
  ]
}
```
- **Response Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "vulnerablePersonId": "vuln-3344-5566-7788",
    "fullName": "Rosa Elvira Guamán",
    "conditionType": "ADULTO_MAYOR",
    "supportContactsCount": 2,
    "registeredAt": "2026-11-28T18:50:00.000Z"
  },
  "message": "Registro de persona vulnerable guardado con resguardo confidencial."
}
```

### 9.2 Endpoint de Directorio de Violencia Intrafamiliar (RF-31)
- **Ruta:** `GET /api/care/domestic-violence-directory`
- **Headers:** `Authorization: Bearer <token_directiva>`
- **Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "institution": "Departamento de Violencia Intrafamiliar (DEVIF - Policía)",
      "hotline": "1800-DELITO (Opción 4)",
      "emergencyPhone": "911",
      "address": "Unidad de Flagrancia Norte, Av. Patria y 9 de Octubre",
      "protocolGuide": "Ruta de protección emergente: acogida inmediata y medidas de amparo sin confrontación vecinal."
    }
  ]
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Sección protegida con candado visual y confirmación de rol directivo.
2. **Consent Checkbox:** Checkbox obligatorio y destacado para avalar el consentimiento informado antes de habilitar el botón de envío.
3. **Form Entry:** Campos limpios para contactos de apoyo con opción de agregar múltiples teléfonos.
4. **Confidential Profile View:** Ficha médica/asistencial con diseño sobrio y advertencia de privacidad en cabecera.
5. **Empty State:** "No se registran personas en el padrón de atención prioritaria del sector".
6. **Error / Unauthorized:** Bloqueo absoluto con pantalla blanca limpia y mensaje "Acceso restringido a la directiva comunitaria".
7. **Quick Dial Action:** Botones de llamada directa para los contactos de apoyo en situaciones de sismo o incendio.

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `POST /api/care/vulnerable-persons`
- `GET /api/care/vulnerable-persons` (`PRESIDENTE`, `DIRECTIVA`)
- `GET /api/care/vulnerable-persons/:id` (`PRESIDENTE`, `DIRECTIVA`)
- `PUT /api/care/vulnerable-persons/:id/contacts`
- `GET /api/care/domestic-violence-directory` (`PRESIDENTE`, `DIRECTIVA`)
- `GET /api/care/useful-contacts` (Público autenticado, RF-32)

### 10.2 Modelos Prisma
- **`VulnerablePerson`**: `id`, `sectorId`, `fullName`, `nationalId`, `age`, `conditionType`, `address`, `latitude`, `longitude`, `careNotes`, `hasInformedConsent`, `createdAt`, `updatedAt`.
- **`VulnerableSupportContact`**: `id`, `vulnerablePersonId`, `name`, `phone`, `relationship`, `isPrimary`.
- **`DomesticViolenceResource`**: `id`, `institution`, `hotline`, `emergencyPhone`, `address`, `protocolGuide`, `isActive`.

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Pruebas de integración sobre PostgreSQL real validando control de acceso granular y obligatoriedad del consentimiento informado.
- **Casos Validados:** Creación de registro vulnerable con contactos de apoyo; validación de consentimiento informado obligatorio (RN-11); rechazo de acceso para usuarios con rol `RESIDENTE` o `COLABORADOR_EXTERNO` (RN-04).
- **Limpieza:** Ejecución en sandbox y retiro de cualquier script temporal.
