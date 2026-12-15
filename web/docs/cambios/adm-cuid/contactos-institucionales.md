# ADM-CUID 08 y 09 — Contactos institucionales

## 1. Información general
- Responsable: Evelyn Valverde.
- Fecha: 15 de diciembre de 2026.
- Módulo: ADM-CUID.
- Rama: `feature/web-adm-cuid-contacts`.
- Estado: implementado visualmente, sin conexión a servicios.

## 2. Objetivo
Permitir buscar, revisar, crear, publicar y ocultar fichas institucionales de ejemplo.

## 3. Diseños implementados
| Código | Pantalla | Estado |
|---|---|---|
| 08 | Contactos institucionales | Implementada |
| 09 | Agregar o editar contacto | Implementada |
| 09A | Confirmar publicación | Implementada |
| 09B | Confirmar ocultación | Implementada |

## 4. Cambios realizados
- Directorio con filtros en vivo, conteo y paginación de cinco fichas.
- Formulario de alta y edición con verificación antes de publicar.
- Aviso reutilizable para publicación, borrador y ocultación.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/adm-cuid/pages/InstitutionalContactsPage.jsx` | Creado | Listado y filtros |
| `web/src/features/adm-cuid/pages/EditContactPage.jsx` | Creado | Alta y edición |
| `web/src/features/adm-cuid/modals/PublishContactModal.jsx` | Creado | Confirmación 09A |
| `web/src/features/adm-cuid/modals/HideContactModal.jsx` | Creado | Confirmación 09B |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Marco y menú de la directiva | Se usa el layout compartido | El menú lo mantiene el equipo de layouts |
| Botones inferiores recortados en el diseño | Publicar, guardar borrador, ocultar y cancelar | Hacen falta para completar el flujo |

## 7. Decisiones
Los teléfonos, correos y fuentes son de ejemplo. Publicar u ocultar solo cambia la ficha dentro de la pantalla.

## 8. Pendiente
Capturas del resultado y revisión visual con el equipo.
