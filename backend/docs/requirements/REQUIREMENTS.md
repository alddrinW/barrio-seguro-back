# Especificación Técnica de Requerimientos del Sistema - Barrio Seguro
## Plataforma Backend: Sistema de Reportes Interbarrial y Gestión Comunitaria

---

## 1. Información General del Proyecto
- **Nombre del Sistema:** Barrio Seguro – Red Interbarrial de Seguridad y Gestión Comunitaria
- **Subproyecto:** Plataforma Backend API RESTful
- **Versión:** 1.0.0 (Alineada con Requisitos V1)
- **Dominio del Sistema:** Seguridad Ciudadana Colaborativa, Articulación Interbarrial, Derivación Institucional, Prevención Situacional y Participación Democrática Vecinal
- **Ecosistema Tecnológico:** Node.js 22 LTS, TypeScript 5.8, PostgreSQL 18, Prisma ORM 6.19, Express 5.3, OpenStreetMap (WGS84 EPSG:4326 / RFC 7946 GeoJSON), Swagger / OpenAPI 3.0.3, Bcryptjs, JSON Web Tokens (JWT)
- **Repositorio Backend:** `backend/`

---

## 2. Descripción General, Dominio y Objetivos del Sistema

### 2.1 Contexto y Declaración del Problema
Históricamente, la comunicación vecinal en materia de seguridad, vialidad y convivencia ha operado a través de canales informales de mensajería instantánea (grupos de chat). Esta dinámica adolece de fallas críticas:
1. **Falta de Verificación y Difusión de Rumores:** Se emiten avisos no constatados que generan pánico colectivo o desinformación.
2. **Carencia de Historial y Trazabilidad:** Los mensajes se pierden en el flujo cronológico, impidiendo análisis de patrones o evidencias formales.
3. **Exposición Indebida de Información Sensible:** Datos personales, menores de edad, situaciones de vulnerabilidad o violencia intrafamiliar terminan expuestos a terceros.
4. **Desconexión con la Respuesta Institucional:** Los llamados de auxilio no llegan de forma estructurada a la Policía, Municipio o Tránsito, resultando en atenciones tardías o inexistentes.
5. **Aislamiento Territorial:** Los incidentes que ocurren en los límites entre barrios no son advertidos a las comunidades contiguas, facilitando la fuga o recurrencia de infractores.
6. **Desgaste de la Directiva Barrial:** La carga administrativa recae en directivas pequeñas con dificultades para sostener la participación, convocar asambleas y organizar votaciones legítimas.

### 2.2 Propósito y Objetivos de la Plataforma Backend
El backend de **Barrio Seguro** proporciona una infraestructura digital unificada, descentralizada, auditable y segura para:
- **Digitalizar el Ciclo de Vida del Reporte:** Desde la captura georreferenciada (seguridad, vialidad, servicios, convivencia, emergencias) hasta su validación directiva, difusión perimetral, derivación institucional y cierre documentado.
- **Interconectar Barrios en Red:** Establecer enlaces bilaterales acordados entre presidentes barriales para compartir alertas críticas y consolidar mapas de inteligencia territorial.
- **Canalizar Respuestas de Emergencia Inmediatas:** Orquestar disparos de botones de pánico comunitarios con escalamiento, geolocalización de cercanía y notificaciones multicanal (Push, SMS, Correo).
- **Proteger Datos Reservados y Poblaciones Vulnerables:** Garantizar estricta confidencialidad mediante controles criptográficos y de autorización para registros de adultos mayores, personas con discapacidad, casas desocupadas temporalmente y rutas de orientación en violencia intrafamiliar.
- **Fomentar la Gobernanza Participativa:** Facilitar el censo barrial, la creación de comités temáticos, convocatorias a asambleas con confirmación de asistencia, encuestas con 1 voto por vecino verificado y solicitudes de infraestructura comunitaria respaldadas con firmas ciudadanas.

### 2.3 Alcance Operativo
- **Incluye en Backend:**
  - Gestión jerárquica de roles y permisos granulares (RBAC).
  - Verificación comunitaria y padrón de vecinos por sector/barrio.
  - Creación y administración de barrios, sectores y delimitaciones GeoJSON.
  - Registro, categorización, nivelación de urgencia y moderación de reportes de incidentes.
  - Manejo de evidencia multimedia (imágenes, notas de voz, videos cortos).
  - Canal de reportes anónimos para proteger denunciantes de represalias.
  - Georreferenciación y cálculos espaciales de proximidad (Haversine).
  - Despacho y confirmación de lectura de alertas de emergencia con escalamiento.
  - Protocolo de vinculación interbarrial bilateral y mensajería segura entre presidentes.
  - Registro cifrado y reservado de personas vulnerables y redes de auxilio.
  - Notificaciones de ausencia temporal de vivienda con visibilidad selectiva y bitácoras de patrullaje.
  - Directorio oficial de auxilio y derivación formal a organismos de control (Policía, Municipio, Tránsito).
  - Gestión de asambleas, eventos geolocalizados, votaciones comunitarias ponderadas a 1 voto por vecino.
  - Solicitudes de mejoras de infraestructura con acumulación de respaldos vecinales y exportación de pliegos oficiales.
  - Régimen sancionatorio gradual de usuarios (advertencia, suspensión temporal, bloqueo).
  - Bitácora inmutable de auditoría para todas las operaciones sensibles.
  - API de integración para consumo externo de autoridades.
- **Excluye del Alcance:**
  - Atención y despacho físico directo de unidades de emergencia (el sistema es un canal articulador, no un centro 911 ni sustituto de fuerzas del orden).
  - Sistemas de reconocimiento facial, análisis biométrico o videovigilancia algorítmica automatizada.

---

## 3. Matriz de Actores, Perfiles y Gobernanza de Acceso (RBAC)

El sistema define 8 perfiles con privilegios estrictamente delimitados según la necesidad de negocio:

| Perfil / Rol | Código Enum | Alcance y Descripción de Privilegios | Restricciones Específicas |
|---|---|---|---|
| **Administrador del Sistema** | `SUPERADMIN` | Control maestro de la plataforma. Registra y audita barrios, gestiona catálogos globales, monitorea el rendimiento del cluster, supervisa la bitácora de auditoría inmutable y administra credenciales globales. | No interviene en la votación vecinal interna ni altera deliberadamente las decisiones comunitarias de los barrios. |
| **Presidente de Barrio** | `PRESIDENTE` | Máxima autoridad del barrio en la plataforma. Valida solicitudes de registro de vecinos, modera y valida reportes previo a su difusión pública, suscribe acuerdos de vinculación interbarrial con barrios contiguos, deriva incidentes a autoridades, convoca asambleas, inicia votaciones, gestiona grupos y aplica sanciones. Tiene la potestad de delegar y traspasar su cargo formalmente. | Sus facultades administrativas se circunscriben estrictamente a su barrio y a los canales expresamente compartidos por barrios vecinos vinculados. |
| **Directiva / Comité Comunitario** | `DIRECTIVA` | Órgano colegiado de apoyo ejecutivo al Presidente. Puede revisar y validar reportes, gestionar convocatorias, acceder al registro reservado de personas vulnerables, revisar reportes anónimos sensibles y coordinar rondas de vigilancia. | No puede traspasar la presidencia barrial ni disolver vínculos interbarriales sin autorización del Presidente. |
| **Vecino Verificado** | `VECINO_VERIFICADO` | Residente permanente del sector cuya pertenencia fue validada por el Presidente o Directiva. Puede emitir reportes de incidentes, accionar el botón de pánico de emergencia, recibir alertas segmentadas, comentar y hacer seguimiento a sus reportes, registrar ausencia temporal de su hogar eligiendo quién lo cuida, participar en asambleas, votar en encuestas (1 voto por persona) y respaldar solicitudes de infraestructura. | No puede ver reportes ajenos confidenciales, datos de personas vulnerables ni bitácoras policiales de casas desocupadas de otros vecinos. |
| **Colaborador Externo** | `COLABORADOR_EXTERNO` | Persona no residente que labora, presta servicios o colabora activamente en el barrio (comerciantes, docentes, promotores sociales). Acceso a avisos generales, calendario de eventos públicos y alertas de tránsito o servicios. | No tiene derecho a voto en decisiones barriales, no accede a casos reservados ni puede emitir alertas de emergencia directas sin validación. |
| **Persona Vulnerable** | `PERSONA_VULNERABLE` | Adulto mayor, persona con discapacidad motriz/sensorial, condición médica severa o en riesgo. Registrada con su consentimiento explícito o el de su apoderado. Vinculada a una red de contactos de apoyo familiar y vecinal para auxilio prioritario. | Sus datos médicos y de localización exacta permanecen encriptados y con visibilidad reservada exclusiva para la Directiva y sus contactos de apoyo. |
| **Líder de Barrio Vecino** | `LIDER_VECINO` | Presidente de un barrio geográficamente colindante que mantiene un vínculo interbarrial formalmente aceptado. Puede recibir y compartir reportes de seguridad compartidos, colaborar en cuadrantes limítrofes y comunicarse por el canal privado interbarrial. | No tiene administración sobre los residentes, grupos, votaciones ni presupuesto del barrio vecino. |
| **Autoridad Institucional** | `AUTORIDAD` | Agentes oficiales acreditados (Policía Comunitaria, Tránsito, Municipio, Cuerpo de Bomberos). Reciben incidentes derivados, actualizan el estado de la intervención, emiten respuestas institucionales, consultan mapas de calor e interactúan vía API externa. | No participan en la deliberación política barrial ni pueden ver casos anónimos no derivados. |

---

## 4. Requerimientos Funcionales Detallados (42 RF)

### 4.1 Módulo 1: Registro, Verificación de Pertenencia y Acceso Comunitario
- **RF-01: Registro Nominal y Territorial de Vecinos**
  - El sistema permitirá el autorregistro de ciudadanos capturando: nombres, apellidos, cédula de identidad/DNI (única), correo electrónico, número telefónico, dirección domiciliaria exacta, código de unidad familiar/vivienda y selección de barrio y sector/manzana.
  - La contraseña se almacenará con hash irreversible bcrypt (cost factor >= 10).
  - Estado inicial de la cuenta: `PENDIENTE_VERIFICACION`.
- **RF-02: Flujo de Verificación y Aprobación de Pertenencia**
  - Las solicitudes en estado `PENDIENTE_VERIFICACION` aparecerán en el panel del Presidente y Directiva del barrio respectivo.
  - La directiva podrá aprobar la solicitud (transicionando a `VERIFICADO`), solicitar corrección o rechazarla con motivo fundamentado.
  - El usuario no podrá emitir reportes públicos ni votar hasta ser verificado (RN-01).
- **RF-03: Gestión de Roles y Permisos Granulares (RBAC)**
  - El sistema validará en cada endpoint el token JWT y los claims del rol asociado (`SUPERADMIN`, `PRESIDENTE`, `DIRECTIVA`, `VECINO_VERIFICADO`, `COLABORADOR_EXTERNO`, `AUTORIDAD`).
- **RF-04: Creación y Administración Territorial de Barrios y Sectores**
  - Registro de barrios con: nombre, código único, ciudad, provincia, código postal, coordenadas del centroide (lat/lng WGS84), polígono GeoJSON delimitador (RFC 7946) y capacidad familiar máxima (200-250 familias).
- **RF-05: Traspaso de Presidencia con Preservación Histórica**
  - El Presidente saliente o el Superadmin podrá transferir el rol de Presidente titular a otro vecino verificado del barrio.
  - La operación quedará asentada en la bitácora histórica inmutable (`presidencyTransferHistory`), conservando íntegros los registros de incidentes, asambleas y convenios interbarriales previos (RN-07).
- **RF-06: Invitaciones Mediante Enlace y Código QR/Alfanumérico**
  - Generación de tokens de invitación temporal firmados criptográficamente para enrolamiento ágil de nuevos miembros vinculados automáticamente al sector correspondiente.
- **RF-07: Registro de Colaboradores Externos con Acceso Restringido**
  - Mecanismo para dar de alta a no residentes con justificación de actividad en el barrio (comercio, seguridad privada, educación), limitando sus permisos a lectura de anuncios y eventos.

### 4.2 Módulo 2: Reportes de Incidentes y Moderación
- **RF-08: Creación Estandarizada de Reportes de Incidentes**
  - Captura obligatoria de: tipo/categoría (`SEGURIDAD`, `VIALIDAD`, `SERVICIOS`, `CONVIVENCIA`, `EMERGENCIA`, `OTRO`), descripción detallada de hechos (sin acusaciones nominativas, RN-03), coordenadas georreferenciadas (latitud/longitud), fecha y hora automáticas del servidor.
- **RF-09: Soporte de Evidencia Multimedia Digital**
  - Posibilidad de anexar hasta 5 archivos multimedia (imágenes JPEG/PNG/WebP, notas de voz de audio AAC/MP3 o clips de video MP4) con validación estricta de tamaño y MIME type.
- **RF-10: Nivelación Operativa de Urgencia**
  - Clasificación del nivel de urgencia: `INFORMATIVO` (baja prioridad comunitaria), `IMPORTANTE` (requiere atención vecinal o municipal pronta), `EMERGENCIA` (riesgo inminente a la vida o integridad física).
- **RF-11: Reportes Sensibles Anónimos**
  - Modalidad de denuncia confidencial donde la identidad del vecino queda desacoplada de la vista pública y solo es trazable por el sistema bajo cifrado para evitar represalias personales.
- **RF-12: Máquina de Estados del Reporte y Trazabilidad**
  - Estados formales: `RECIBIDO` ➡️ `EN_REVISION` ➡️ `DERIVADO` ➡️ `ATENDIDO` ➡️ `CERRADO`.
  - Cada transición registrará usuario responsable, marca de tiempo y comentario de novedad. Ningún reporte se destruye físicamente (RN-12).
- **RF-13: Comentarios y Actualizaciones Operativas**
  - Hilo estructurado de seguimiento donde residentes autorizados, directiva y autoridades aportan información y resoluciones del caso.
- **RF-14: Visualización Multi-Modal (Mapa y Lista con Filtros)**
  - Endpoints para listar reportes en formato tabular paginado y capa GeoJSON para renderizado cartográfico en OpenStreetMap, con filtros por tipo, fecha, urgencia, estado y sector.
- **RF-15: Derivación Institucional a Autoridades**
  - Funcionalidad para canalizar formalmente un incidente a entidades oficiales (Policía Nacional, Agentes de Tránsito, Empresa de Obras Públicas, Servicios Eléctricos), generando ficha de derivación con número de oficio o radicado.
- **RF-16: Análisis Espacio-Temporal de Puntos y Horarios Críticos**
  - Agrupación geoespacial algorítmica y mapas de calor que correlacionan concentración de incidentes, días de la semana y franjas horarias para identificar patrones delictivos o de deterioro vial.
- **RF-17: Validación Previa Configurable para Mitigación de Falsas Alarmas**
  - Parámetro a nivel de barrio que exige que todo reporte ordinario de seguridad o convivencia sea aprobado por el Presidente o Directiva antes de difundirse al resto de la comunidad (RN-02).
  - Las alertas marcadas con urgencia `EMERGENCIA` omiten la cola de validación y se difunden de forma inmediata (RN-02).

### 4.3 Módulo 3: Alertas y Notificaciones Multicanal
- **RF-18: Despacho Multicanal (Push, Correo y SMS)**
  - Motor de eventos backend para encolar y enviar notificaciones vía WebPush, correo electrónico transaccional y pasarela SMS de respaldo.
- **RF-19: Botón de Alerta de Emergencia Ciudadana**
  - Activación inmediata de botón de auxilio que despacha una señal prioritaria a vecinos ubicados dentro de un radio geográfico predefinido (ej. 500 metros vía Haversine) y a la Directiva barrial.
- **RF-20: Segmentación de Alertas por Cuadrante, Sector o Grupo**
  - Capacidad de focalizar la difusión de una alerta a una manzana específica, a todo el barrio o a comités concretos.
- **RF-21: Confirmación de Lectura y Protocolo de Escalamiento**
  - Registro de acuse de recibo de alertas de emergencia por parte de los vecinos contactados; si en un intervalo parametrizado (ej. 60 segundos) no hay respuesta, el sistema escala la alerta a contactos de segundo nivel y autoridades.
- **RF-22: Matriz Personalizada de Preferencias de Alerta por Usuario**
  - Configuración granular por vecino para seleccionar qué categorías de alertas desea recibir en su móvil y por cuál canal preferido (Push / SMS / Email).

### 4.4 Módulo 4: Red Interbarrial y Coordinación Territorial
- **RF-23: Protocolo de Vinculación Bilateral entre Barrios**
  - Un Presidente de barrio puede enviar una solicitud de vinculación a un barrio contiguo; el vínculo se perfecciona y activa únicamente con la aceptación explícita del Presidente receptor (RN-05).
- **RF-24: Difusión Interbarrial de Alertas Compartidas**
  - El Presidente emisor puede marcar un reporte para compartirlo selectivamente con uno o todos los barrios formalmente vinculados.
- **RF-25: Configuración Granular de Visibilidad del Reporte**
  - Selector de alcance de visibilidad en el reporte: `SOLO_BARRIO`, `BARRIOS_VINCULADOS`, `SOLO_AUTORIDADES`.
- **RF-26: Consola Analítica Interbarrial Consolidada**
  - Panel de inteligencia territorial que consolida estadísticas, tendencias delictivas y mapas conjuntos para líderes comunitarios y mandos policiales del circuito.
- **RF-27: Canal de Mensajería Segura entre Presidentes Vinculados**
  - Mensajería interna cifrada y registrada entre autoridades de barrios vinculados para coordinación logística, operativos conjuntos y mingas interbarriales.

### 4.5 Módulo 5: Prevención y Cuidado Comunitario
- **RF-28: Notificación Preventiva de Ausencia del Hogar (Casas Seguras)**
  - Registro voluntario de ausencia temporal por parte del titular de la vivienda: rango de fechas, instrucciones de emergencia y selección restrictiva de vecinos de confianza autorizados para ver la alerta (RN-08).
  - Bitácora de rondas preventivas registradas por directiva o cuadrante policial.
- **RF-29: Registro Cifrado y Reservado de Personas Vulnerables**
  - Módulo con estricta restricción de acceso para registrar a adultos mayores en soledad, personas con discapacidad o en condición médica crítica, requiriendo consentimiento informado explícito (RN-04, RN-11).
- **RF-30: Red de Apoyo y Contactos de Rescate Prioritario**
  - Vinculación de cada persona vulnerable a 2 o más contactos de apoyo (familiares o vecinos cercanos) para notificación automática prioritaria en caso de contingencia.
- **RF-31: Directorio y Rutas Confidenciales de Atención en Violencia Intrafamiliar**
  - Sección reservada con protocolos, números de emergencia especializados, casas de acogida, juzgados de la mujer y rutas seguras de atención psicológica y legal (RN-04).
- **RF-32: Directorio de Contactos de Utilidad Pública y Puntos Seguros**
  - Guía indexada de teléfonos y coordenadas de Unidades de Policía Comunitaria (UPC), Cuerpo de Bomberos, ambulancias, brigadas municipales y cuadrantes de tránsito.

### 4.6 Módulo 6: Comunidad, Democracia y Participación Vecinal
- **RF-33: Creación y Gestión de Grupos Temáticos o Comisiones**
  - Organización interna del barrio en comisiones temáticas: Directiva, Comité de Fiestas, Comisión de Deportes, Brigada de Seguridad, Cuidado Ambiental.
- **RF-34: Convocatorias a Asambleas y Eventos Geolocalizados**
  - Creación de asambleas barriales con ubicación en el mapa, fecha, hora, orden del día, confirmación de asistencia en tiempo real de los vecinos y recordatorios automatizados.
- **RF-35: Votaciones y Encuestas Comunitarias (1 Voto por Vecino Verificado)**
  - Apertura de consultas vinculantes o de sondeo con opciones múltiples; el backend garantiza criptográfica y relacionalmente que cada vecino verificado emita un único voto intransferible (RN-06).
- **RF-36: Tablero Digital de Anuncios Comunitarios**
  - Muro digital oficial donde la directiva y líderes publican comunicados oficiales, logros barriales, mingas y avisos de interés general.
- **RF-37: Solicitudes de Infraestructura y Respaldo Ciudadano**
  - Módulo donde vecinos registran peticiones de mejoras urbanas (reductores de velocidad, señalética, bacheo, luminarias), sumando adhesiones/firmas digitales de otros vecinos verificados y generando un expediente documental estructurado para el Municipio.

### 4.7 Módulo 7: Administración, Moderación y Auditoría
- **RF-38: Consola de Moderación y Supervisión Directiva**
  - Panel de control para el Presidente y Directiva: administración de solicitudes de usuarios, moderación de reportes recibidos, supervisión de grupos y métricas operativas.
- **RF-39: Reportes Estadísticos Exportables (PDF y Excel)**
  - Generación de reportes periódicos (semanales, mensuales, anuales) con indicadores de gestión, tipología de incidentes, tasa de atención y tiempos de respuesta, exportables en formatos estándares.
- **RF-40: Bitácora Inmutable de Auditoría**
  - Registro detallado en tabla `AuditLog` de todas las mutaciones críticas: cambio de rol, traspaso de presidencia, aprobación o rechazo de usuarios, derivación de casos, sanciones y eliminación de contenido no deseado.
- **RF-41: Régimen Sancionatorio Gradual de Usuarios**
  - Mecanismo para aplicar advertencias formales, suspensiones temporales de permisos (ej. 7, 15 o 30 días) o bloqueo definitivo a cuentas que difundan falsedades, acusaciones difamatorias o hagan mal uso del botón de emergencia (RN-09).
- **RF-42: API de Integración Externa para Autoridades**
  - Especificación de endpoints seguros para que sistemas del Municipio o la Policía consuman reportes derivados o sincronicen cámaras y recursos de seguridad en el sector.

---

## 5. Requerimientos No Funcionales (RNF)

| Código | Dimensión Técnica | Criterio de Aceptación y Especificación Backend |
|---|---|---|
| **RNF-01** | **Seguridad Criptográfica** | Implementación de TLS 1.3 en transporte, hashing Bcrypt con coste 10 para credenciales, tokens JWT firmados con algoritmo HS256/RS256 con revocación, y cifrado simétrico AES-256-GCM para campos de alta sensibilidad en reposo. |
| **RNF-02** | **Privacidad y Cumplimiento Normativo** | Apego a principios de consentimiento informado, minimización de datos (captura exclusiva de campos necesarios) y derecho de supresión de datos no sujetos a bitácora legal. |
| **RNF-03** | **Confidencialidad Estricta** | Segregación lógica de datos de personas vulnerables, violencia intrafamiliar y reportes anónimos. Bloqueo en controladores y consultas Prisma para roles no facultados. |
| **RNF-04** | **Usabilidad y Accesibilidad de APIs** | Respuestas JSON con esquema predecible estandarizado (formato JSend), códigos de estado HTTP semánticos y mensajes de error legibles en idioma español sin exponer trazas técnicas internas. |
| **RNF-05** | **Estándares Espaciales Abiertos** | Todas las coordenadas deben almacenarse en formato decimal WGS84 (EPSG:4326) y exportarse en RFC 7946 GeoJSON FeatureCollection para compatibilidad universal con OpenStreetMap y Leaflet. |
| **RNF-06** | **Disponibilidad del Servicio** | Arquitectura backend preparada para una disponibilidad mensual mínima de 99.0%, con colas prioritarias para la ingesta y despacho inmediato de alertas de emergencia. |
| **RNF-07** | **Rendimiento y Latencia de Alertas** | Procesamiento y notificación de alertas de emergencia entregadas en menos de 10 segundos al 95% de los destinatarios. Tiempo de respuesta en endpoints comunes inferior a 150ms bajo condiciones normales de red. |
| **RNF-08** | **Resiliencia y Conectividad Degradada** | Endpoints de ingesta preparados para recibir lotes de reportes capturados previamente en modo offline por el cliente móvil, procesando marcas de tiempo de origen y evitando duplicidad de envíos. |
| **RNF-09** | **Arquitectura de Plataforma Desacoplada** | Diseño de API RESTful agnóstica de cliente, capaz de abastecer simultáneamente la app móvil (Flutter/React Native) de vecinos y el panel web de directiva y autoridades. |
| **RNF-10** | **Escalabilidad Horizontal y Multi-Barrio** | Modelo de datos y servicios diseñados con particionamiento lógico por barrio (`sectorId`), soportando miles de usuarios concurrentes y cientos de barrios sin degradación de rendimiento. |
| **RNF-11** | **Mantenibilidad y Clean Architecture** | Código modular en TypeScript organizado por dominios de negocio (`modules/`), con tipado estricto, esquemas de validación Zod en fronteras y separación limpia en Capas (Routes -> Controllers -> Services -> Repositories/Prisma). |
| **RNF-12** | **Respaldo y Recuperación ante Desastres** | Estrategia de backups diarios de PostgreSQL, con retención programada y capacidad de restauración en tiempo (RTO < 2 horas, RPO < 24 horas). |

---

## 6. Reglas de Negocio e Invariantes del Sistema (RN)

- **RN-01 (Publicación Exclusiva por Vecinos Verificados):** Únicamente los usuarios en estado `VERIFICADO` y con rol autorizado pueden registrar reportes públicos, emitir alertas o votar en el barrio. Cuentas pendientes o colaboradoras tienen capacidades de solo lectura o restringidas.
- **RN-02 (Difusión Inmediata de Emergencias vs. Validación Previa Ordinaria):** Los reportes con urgencia `EMERGENCIA` se transmiten de inmediato a vecinos cercanos y directiva. Los reportes ordinarios de seguridad o convivencia pasan por validación previa de la Directiva si el barrio tiene activa dicha regla.
- **RN-03 (Prohibición de Difamación y Acusaciones Nominativas):** Los reportes describen exclusivamente hechos observables, indumentaria o circunstancias objetivas. Se prohíbe explícitamente incluir nombres propios, cédulas o fotografías acusatorias de presuntos responsables en texto visible.
- **RN-04 (Confidencialidad de Violencia Intrafamiliar y Vulnerabilidad):** Los casos de violencia intrafamiliar y el registro de personas vulnerables son estrictamente confidenciales. Solo el Presidente y la Directiva acreditada tienen visibilidad de estos módulos.
- **RN-05 (Consentimiento Mutuo para Vinculación Interbarrial):** La conexión entre dos barrios exige una solicitud formal de un Presidente y la aceptación explícita del Presidente del otro barrio. Sin acuerdo bilateral, no es posible compartir alertas interbarriales.
- **RN-06 (Principio Democrático de Un Voto por Vecino):** Cada vecino verificado tiene derecho a exactamente un voto por votación comunitaria activa. El sistema rechaza cualquier intento de voto duplicado a nivel de restricción de base de datos (`@@unique([voteId, userId])`).
- **RN-07 (Unicidad y Trazabilidad de la Presidencia Barrial):** Cada barrio posee exactamente un Presidente titular en funciones en un momento dado. Cualquier cambio de mando genera una entrada inmutable en la bitácora histórica de presidencia.
- **RN-08 (Privacidad Restringida en Avisos de Ausencia):** La notificación de casa desocupada es visible únicamente para el usuario emisor, las autoridades policiales asignadas y los vecinos de confianza expresamente seleccionados por el titular.
- **RN-09 (Régimen Sancionatorio Gradual):** La emisión reiterada de reportes falsos o malintencionados genera una advertencia formal del sistema. Ante reincidencias (>= 2 advertencias), el usuario es suspendido temporalmente o bloqueado.
- **RN-10 (No Sustitución de Cuerpos de Socorro):** El sistema advierte explícitamente al emitir emergencias de gravedad crítica que el usuario debe comunicarse de inmediato con las líneas de auxilio oficiales (911 / Policía Nacional).
- **RN-11 (Consentimiento Informado para Registro Vulnerable):** El alta de una persona vulnerable requiere la confirmación explícita de consentimiento informado otorgado por la persona o su representante legal.
- **RN-12 (Inmutabilidad Histórica y Preservación de Evidencias):** Los reportes de incidentes no se eliminan físicamente de la base de datos; su cierre o desestimación se gestiona mediante cambio de estado y archivado para preservar la evidencia histórica.

---

## 7. Análisis de Riesgos y Matriz de Mitigación

| Riesgo Técnico / Operativo | Probabilidad | Impacto | Estrategia de Mitigación Backend |
|---|---|---|---|
| Saturación por reportes falsos o bromas pesadas | Media | Alto | Filtro de validación previa por directiva (RF-17), régimen de sanciones automáticas y bloqueos de cuenta (RF-41) e historial de reputación del usuario. |
| Fuga o exposición de datos sensibles de vecinos | Baja | Crítico | Principio de mínimo privilegio (RBAC), endpoints desacoplados, cifrado de campos de vulnerabilidad y auditoría inmutable de accesos (RF-40). |
| Demora en la entrega de alertas de pánico | Baja | Crítico | Empleo de brokers de mensajería livianos, despacho asíncrono no bloqueante y canales de contingencia por SMS cuando no haya conexión push (RF-18, RNF-07). |
| Baja adopción digital en adultos mayores | Alta | Alto | Integración de flujos de registro asistido por parte de la directiva y módulo de personas vulnerables gestionado por familiares o vecinos de apoyo (RF-29). |
| Falta de respuesta de autoridades públicas | Media | Medio | Registro cronometrado de fecha y hora de derivación (RF-15) y reportes estadísticos consolidados de gestión (RF-39) que sirven como evidencia formal ante el Municipio. |
| Inconsistencia de datos ante conectividad intermitente | Media | Medio | Diseño de endpoints idempotentes con soporte de timestamps de cliente para sincronización posterior a reconexión. |

---

## 8. Priorización de Implementación y Fases del Roadmap

### Fase 1: Núcleo Operativo Barrial (MVP Monobarrial)
- **Requerimientos:** RF-01, RF-02, RF-03, RF-08, RF-10, RF-12, RF-14, RF-15, RF-17, RF-18, RF-19, RF-20, RF-32, RF-38.
- **RNF Clave:** RNF-01 a RNF-04, RNF-06.
- **Entregable:** Operación autónoma de un barrio individual: registro y verificación de vecinos, reportes con validación previa o difusión de emergencia, botón de auxilio rápido, directorio y panel directivo.

### Fase 2: Red Interbarrial, Democracia y Participación
- **Requerimientos:** RF-04, RF-05, RF-06, RF-09, RF-11, RF-13, RF-21, RF-22, RF-23 a RF-27, RF-33 a RF-37, RF-39, RF-41.
- **Entregable:** Interconexión entre barrios vecinos, visibilidad compartida, invitaciones por enlace/código, evidencia multimedia, grupos temáticos, asambleas geolocalizadas, votaciones comunitarias (1 voto por vecino), solicitudes de infraestructura y panel estadístico.

### Fase 3: Prevención Situacional Avanzada e Integración Institucional
- **Requerimientos:** RF-07, RF-16, RF-28 a RF-31, RF-40, RF-42.
- **Entregable:** Vigilancia de casas desocupadas, registro protegido de personas vulnerables, rutas reservadas en violencia intrafamiliar, mapa de calor espacio-temporal de zonas críticas, bitácora exhaustiva de auditoría y API de enlace con autoridades.
