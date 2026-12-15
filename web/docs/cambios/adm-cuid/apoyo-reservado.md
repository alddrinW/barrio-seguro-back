# ADM-CUID 55 y 56 — Apoyo reservado

## 1. Información general
- Responsable: Evelyn Valverde.
- Fecha: 15 de diciembre de 2026.
- Módulo: ADM-CUID.
- Rama: `feature/web-adm-cuid-contacts`.
- Estado: implementado visualmente, sin conexión a servicios.

## 2. Objetivo
Revisar registros reservados de ejemplo, confirmar un permiso y administrar quién puede ver el apoyo.

## 3. Diseños implementados
| Código | Pantalla | Estado |
|---|---|---|
| 55 | Registro reservado de apoyo | Implementada |
| 55A | Registrar solicitud de apoyo | Implementada |
| 55B | Revisar permiso | Implementada |
| 56 | Red de apoyo autorizada | Implementada |
| 56A | Añadir contacto autorizado | Implementada |
| 56B | Retirar permiso | Implementada |

## 4. Cambios realizados
- Listado R-014 y R-015 con acceso a la red o a la revisión del permiso.
- Formulario reservado que solo se guarda tras confirmar.
- Alta y retiro de personas autorizadas dentro del mismo ejemplo.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/adm-cuid/pages/PrivateSupportPage.jsx` | Creado | Registro 55 |
| `web/src/features/adm-cuid/pages/AuthorizedSupportPage.jsx` | Creado | Red 56 |
| `web/src/features/adm-cuid/data/mockSupportContacts.js` | Creado | Registros y personas de ejemplo |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Parte inferior de la red recortada | Botón Añadir a la red y regreso al listado | Completa el alta sin inventar otra pantalla |

## 7. Decisiones
Los nombres y motivos son ficticios. Nada de esta sección se publica ni sale del navegador.

## 8. Pendiente
Capturas y revisión visual con el equipo.
