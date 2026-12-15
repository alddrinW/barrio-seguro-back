# Documento de Requerimientos – Sistema de Reportes Interbarrial (Versión 1.0)

## 1. Introducción
El sistema permite que vecinos y líderes de un barrio reporten incidentes, reciban alertas y se coordinen con barrios vecinos y con las autoridades, en una sola plataforma con historial y privacidad.

### Problema
Hoy los avisos circulan por grupos de mensajería informales: no se verifican, no dejan historial, exponen información sensible y no llegan de forma ordenada a quien debe atenderlos. Los incidentes de seguridad (personas ajenas que merodean, robos, consumo de alcohol en la vía pública), de vialidad (falta de señalización o reductores de velocidad, vehículos mal estacionados, baches) y de convivencia (violencia intrafamiliar) se atienden tarde o no se atienden. Además, la directiva es pequeña y le cuesta convocar y sostener la participación.

### Objetivo
Digitalizar el reporte, la validación, la difusión y el seguimiento de incidentes dentro de un barrio y entre barrios vecinos, y facilitar la organización comunitaria.

### Alcance
- **Incluye:** registro y verificación de vecinos, reportes e incidentes, alertas, red interbarrial, grupos y convocatorias, votaciones, registro reservado de personas vulnerables, estadísticas y administración.
- **No incluye:** atención directa de emergencias (el sistema no reemplaza a los servicios oficiales), reconocimiento facial ni videovigilancia propia.

---

## 2. Actores y Perfiles de Usuario
Siete perfiles principales interactúan con el sistema; el presidente del barrio es el actor con más permisos dentro de su comunidad.

| Actor | Descripción | Necesidad principal |
|---|---|---|
| **Presidente de barrio** | Administra el barrio dentro del sistema | Validar reportes, convocar, derivar a autoridades, delegar el cargo |
| **Directiva / comité comunitario** | Grupo reducido de apoyo al presidente | Coordinarse, recibir casos reservados, ampliar la participación |
| **Vecino verificado** | Residente registrado y aprobado | Reportar, recibir alertas, participar y votar |
| **Colaborador externo** | Persona no residente que colabora o trabaja en el barrio | Acceso limitado a convocatorias y avisos autorizados |
| **Persona vulnerable** | Adulto mayor, persona con discapacidad o en riesgo, registrada con su consentimiento | Recibir ayuda y que sus datos se mantengan reservados |
| **Líder de barrio vecino** | Presidente de un barrio vinculado | Compartir y recibir alertas interbarriales |
| **Autoridad** | Policía, municipio, tránsito | Recibir reportes derivados y dar respuesta |
| **Administrador del sistema** | Personal técnico | Gestionar barrios, usuarios y configuración global |

---

## 3. Requisitos Funcionales
Se definen 42 requisitos agrupados en siete módulos. Prioridad: **Alta** = imprescindible para la primera versión; **Media** = necesaria para el sistema completo; **Baja** = mejora futura.

### 3.1 Registro, verificación y acceso
| ID | Requerimiento | Prioridad |
|---|---|---|
| **RF-01** | El sistema debe permitir registrar vecinos con nombre, contacto y sector o manzana de residencia. | Alta |
| **RF-02** | El sistema debe verificar la pertenencia al barrio: el presidente o la directiva aprueba cada solicitud de ingreso. | Alta |
| **RF-03** | El sistema debe gestionar roles y permisos (presidente, directiva, vecino, colaborador externo, autoridad, administrador). | Alta |
| **RF-04** | El sistema debe permitir crear y administrar barrios y sus sectores. | Media |
| **RF-05** | El sistema debe permitir traspasar la presidencia a otra persona conservando el historial del barrio. | Media |
| **RF-06** | El sistema debe permitir invitar nuevos miembros mediante enlace o código. | Media |
| **RF-07** | El sistema debe permitir registrar colaboradores externos con acceso restringido. | Baja |

### 3.2 Reportes de incidentes
| ID | Requerimiento | Prioridad |
|---|---|---|
| **RF-08** | El usuario debe poder crear un reporte con tipo, descripción, ubicación y fecha y hora automáticas. Tipos: seguridad, vialidad, servicios, convivencia, emergencia y otros. | Alta |
| **RF-09** | El reporte debe admitir fotos, audio o video opcionales. | Media |
| **RF-10** | El reporte debe tener un nivel de urgencia: informativo, importante o emergencia. | Alta |
| **RF-11** | El sistema debe permitir enviar reportes sensibles de forma anónima a la directiva. | Media |
| **RF-12** | El reporte debe tener estados (recibido, en revisión, derivado, atendido, cerrado) con historial de cambios. | Alta |
| **RF-13** | Los usuarios autorizados deben poder comentar y actualizar un reporte. | Media |
| **RF-14** | El sistema debe mostrar los reportes en mapa y en lista, con filtros por tipo, fecha, estado y sector. | Alta |
| **RF-15** | El sistema debe permitir derivar un reporte a una autoridad y registrar la derivación. | Alta |
| **RF-16** | El sistema debe identificar zonas y horarios críticos a partir de reportes repetidos. | Media |
| **RF-17** | Antes de difundirse, un reporte debe poder ser validado por el presidente o la directiva para evitar información falsa (validación configurable). | Alta |

### 3.3 Alertas y notificaciones
| ID | Requerimiento | Prioridad |
|---|---|---|
| **RF-18** | El sistema debe enviar notificaciones push, por correo y por SMS. | Alta |
| **RF-19** | El sistema debe incluir un botón de alerta de emergencia que notifique de inmediato a vecinos cercanos y a la directiva. | Alta |
| **RF-20** | Las alertas deben segmentarse por barrio, sector o grupo. | Alta |
| **RF-21** | El sistema debe confirmar la lectura de alertas de emergencia y escalar a otros contactos si nadie responde. | Media |
| **RF-22** | Cada usuario debe poder configurar qué tipos de alertas recibe y por qué canal. | Media |

### 3.4 Red interbarrial
| ID | Requerimiento | Prioridad |
|---|---|---|
| **RF-23** | Dos barrios deben poder vincularse, con aceptación de ambos presidentes. | Alta |
| **RF-24** | El presidente debe poder compartir un reporte o alerta con uno o varios barrios vinculados. | Alta |
| **RF-25** | La visibilidad de cada reporte debe ser configurable: solo el barrio, barrios vinculados o solo autoridades. | Alta |
| **RF-26** | El sistema debe ofrecer una vista consolidada interbarrial con estadísticas para líderes y autoridades. | Media |
| **RF-27** | El sistema debe ofrecer un canal de comunicación entre presidentes de barrios vinculados. | Media |

### 3.5 Prevención y cuidado comunitario
| ID | Requerimiento | Prioridad |
|---|---|---|
| **RF-28** | El vecino debe poder avisar que se ausenta de su casa y pedir vigilancia, visible solo para los vecinos que él elija. | Media |
| **RF-29** | El sistema debe permitir registrar, con consentimiento, a personas vulnerables (adultos mayores, personas con discapacidad o en riesgo) con acceso restringido a la directiva. | Media |
| **RF-30** | El sistema debe vincular a cada persona vulnerable con contactos de apoyo a quienes alertar si ocurre un incidente. | Media |
| **RF-31** | El sistema debe orientar en casos de violencia intrafamiliar con un directorio de lugares de ayuda y rutas de atención, de forma reservada. | Media |
| **RF-32** | El sistema debe incluir un directorio de contactos útiles (policía, tránsito, municipio, emergencias). | Alta |

### 3.6 Comunidad y participación
| ID | Requerimiento | Prioridad |
|---|---|---|
| **RF-33** | El sistema debe permitir crear grupos por tema o comité (directiva, fiestas, deportes, comisiones). | Media |
| **RF-34** | El sistema debe permitir convocar reuniones y eventos con calendario, confirmación de asistencia y recordatorios. | Alta |
| **RF-35** | El sistema debe permitir crear votaciones y encuestas sobre eventos o decisiones, con un voto por vecino verificado. | Media |
| **RF-36** | El sistema debe incluir un tablero de anuncios comunitarios. | Media |
| **RF-37** | Los vecinos deben poder solicitar mejoras de infraestructura (reductores de velocidad, señalización, obras) y sumar apoyos; el sistema genera un documento para presentarlo a la autoridad. | Media |

### 3.7 Administración y estadísticas
| ID | Requerimiento | Prioridad |
|---|---|---|
| **RF-38** | El presidente debe disponer de un panel para moderar reportes, usuarios y grupos. | Alta |
| **RF-39** | El sistema debe generar estadísticas e informes por periodo, exportables a PDF y Excel. | Media |
| **RF-40** | El sistema debe mantener una bitácora de auditoría de acciones sensibles. | Media |
| **RF-41** | El sistema debe permitir advertir, suspender o bloquear usuarios que difundan información falsa. | Media |
| **RF-42** | El sistema debe ofrecer una API para integrarse con sistemas externos de autoridades (por ejemplo, policía municipal o cámaras de videovigilancia). | Baja |

---

## 4. Requisitos No Funcionales
Los valores numéricos son propuestas iniciales a validar con la comunidad y el equipo técnico.

| ID | Categoría | Requerimiento |
|---|---|---|
| **RNF-01** | Seguridad | Autenticación segura, cifrado en tránsito (TLS) y cifrado en reposo de datos sensibles. |
| **RNF-02** | Privacidad | Consentimiento explícito, minimización de datos y cumplimiento de la normativa de protección de datos personales aplicable. |
| **RNF-03** | Confidencialidad | Acceso por roles; los datos de personas vulnerables y de casos de violencia intrafamiliar solo los ven roles autorizados. |
| **RNF-04** | Usabilidad | Interfaz simple en español, con botones grandes y pocos pasos, pensada para personas mayores y con poca experiencia digital. |
| **RNF-05** | Accesibilidad | Contraste y tamaños de texto adecuados; compatibilidad con lectores de pantalla (WCAG 2.1 AA). |
| **RNF-06** | Disponibilidad | Disponibilidad mensual mínima de 99 %, con prioridad para el envío de alertas de emergencia. |
| **RNF-07** | Rendimiento | Alertas de emergencia entregadas en menos de 10 segundos al 95 % de los destinatarios; pantallas principales en menos de 3 segundos con red móvil. |
| **RNF-08** | Conectividad | Funcionamiento con conexión inestable: captura de reportes sin conexión con envío posterior, fotos comprimidas y respaldo por SMS. |
| **RNF-09** | Plataforma | Aplicación móvil (o PWA) para vecinos y panel web para presidentes y autoridades. |
| **RNF-10** | Escalabilidad | Soportar múltiples barrios y miles de usuarios sin cambios de arquitectura. |
| **RNF-11** | Mantenibilidad | Código modular y API documentada para integraciones. |
| **RNF-12** | Respaldo | Copias de seguridad diarias y plan de recuperación ante fallos. |

---

## 5. Reglas de Negocio
Estas reglas definen quién puede ver y hacer qué, con foco en evitar falsas alarmas y proteger la privacidad.

| ID | Regla |
|---|---|
| **RN-01** | Solo vecinos verificados pueden publicar reportes visibles para el barrio. |
| **RN-02** | Las emergencias se difunden de inmediato; los demás reportes de seguridad y convivencia pasan por validación previa si el barrio la activa. |
| **RN-03** | Un reporte describe hechos y no acusa: no puede publicar nombres ni fotos de presuntos responsables. |
| **RN-04** | Los casos de violencia intrafamiliar y los datos de personas vulnerables son confidenciales y solo los ve la directiva autorizada. |
| **RN-05** | Compartir un reporte con otro barrio exige un vínculo aceptado por ambos presidentes. |
| **RN-06** | Cada vecino verificado tiene un solo voto por votación. |
| **RN-07** | Cada barrio tiene un presidente titular; todo traspaso queda registrado. |
| **RN-08** | El aviso de ausencia es visible solo para los contactos que el propio vecino seleccione. |
| **RN-09** | Los reportes falsos reiterados generan advertencia y, luego, suspensión del usuario. |
| **RN-10** | El sistema no reemplaza a los servicios de emergencia; en emergencias graves indica contactarlos. |
| **RN-11** | Registrar a una persona vulnerable requiere su consentimiento o el de su representante. |
| **RN-12** | Los reportes no se eliminan: se archivan para conservar el historial. |

---

## 6. Supuestos, Restricciones y Riesgos
El mayor riesgo es la baja adopción; el segundo es que los reportes falsos o mal redactados generen conflictos entre vecinos.

### Supuestos
- La mayoría de los vecinos tiene un teléfono con acceso a internet, al menos de forma intermitente.
- Los presidentes de barrio están dispuestos a validar reportes y administrar a su comunidad.
- Las autoridades pueden recibir derivaciones por correo u otro canal digital, aunque no tengan integración técnica.

### Restricciones
- Presupuesto y equipo acotados: la primera versión debe ser un producto mínimo viable.
- Debe cumplirse la normativa de protección de datos personales.
- No se almacenan datos biométricos ni se hace videovigilancia propia.

### Matriz de Riesgos
| Riesgo | Impacto | Mitigación |
|---|---|---|
| Baja adopción por parte de adultos mayores y de una directiva pequeña | Alto | Interfaz simple, capacitación, respaldo por SMS, invitaciones con enlace |
| Falsas alarmas o reportes malintencionados | Alto | Validación previa (RF-17), advertencias y suspensión (RF-41) |
| Fuga de datos sensibles | Alto | Cifrado, roles estrictos, bitácora de auditoría |
| Estigmatización de personas ajenas al barrio | Medio | Regla RN-03 y formularios que guían a describir hechos |
| Poca cooperación entre barrios vecinos | Medio | Diseñar el sistema para que sea útil en un solo barrio antes de vincularlo |
| Autoridades que no responden | Medio | Registro de derivaciones y estadísticas como evidencia para la gestión |
| Conectividad deficiente | Medio | Captura sin conexión y alertas por SMS (RNF-08) |

---

## 7. Priorización y Fases Sugeridas
Se recomienda construir primero un barrio funcional y después abrir la red interbarrial.
- **Fase 1 – Versión mínima (un barrio):** RF-01, RF-02, RF-03, RF-08, RF-10, RF-12, RF-14, RF-15, RF-17, RF-18, RF-19, RF-20, RF-32 y RF-38, con los requisitos no funcionales RNF-01 a RNF-04 y RNF-06.
- **Fase 2 – Red interbarrial y participación:** RF-04, RF-05, RF-06, RF-09, RF-11, RF-13, RF-21, RF-22, RF-23 a RF-27, RF-33 a RF-37, RF-39 y RF-41.
- **Fase 3 – Prevención avanzada e integraciones:** RF-07, RF-16, RF-28 a RF-31, RF-40 y RF-42.
