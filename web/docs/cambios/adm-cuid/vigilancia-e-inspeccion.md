# ADM-CUID 20, 21 y 22 — Vigilancia e inspección

## 1. Información general
- Responsable: Evelyn Valverde.
- Fecha: 15 de diciembre de 2026.
- Módulo: ADM-CUID.
- Rama: `feature/web-adm-cuid-contacts`.
- Estado: implementado visualmente, sin conexión a servicios.

## 2. Objetivo
Recorrer una solicitud de vigilancia de ejemplo desde el listado hasta la asignación, la inspección y el comprobante en el historial.

## 3. Diseños implementados
| Código | Pantalla | Estado |
|---|---|---|
| 20 | Vigilancia de casas vacías | Implementada |
| 21 | Asignar y revisar vigilancia | Implementada |
| 21A | Confirmar asignación | Implementada |
| 21B | Solicitar corrección o rechazar | Implementada |
| 21C | Historial con inspección | Implementada |
| 22 | Registrar inspección | Implementada |
| 22A | Confirmar inspección | Implementada |
| 30A | Notificación de inspección | Aviso reutilizado |
| 30B | Comprobante en historial | Implementada |

## 4. Cambios realizados
- Listado con filtros que se aplican al pulsar el botón.
- Asignación, corrección y rechazo sobre solicitudes ficticias.
- Registro de inspección que deja un comprobante en el historial de la misma solicitud.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/adm-cuid/pages/WatchRequestsPage.jsx` | Creado | Listado 20 |
| `web/src/features/adm-cuid/pages/AssignWatchPage.jsx` | Creado | Asignación e historial |
| `web/src/features/adm-cuid/pages/RegisterInspectionPage.jsx` | Creado | Registro 22 |
| `web/src/features/adm-cuid/AdmCuidExperience.jsx` | Creado | Estado visual del flujo |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Inspecciones como ítem de directiva | La directiva entra desde el historial de una solicitud activa | Ese ítem existe en el rol autoridad, no en el menú de directiva |
| Notificaciones 30A y 30B como pantallas propias | Aviso general y línea de historial | El encargo pide reutilizar las notificaciones |

## 7. Decisiones
No hay domicilios, titulares ni códigos de acceso. La nota de ejemplo pide revisar desde afuera.

## 8. Pendiente
Capturas del recorrido completo y revisión con el equipo.
