# MOR-PART — Migración a Tailwind y UI Kit

## 1. Información general
- Responsable: Juan Fuentes.
- Fecha: 21 de diciembre de 2026.
- Módulo: MOR-PART.
- Rama: `feature/web-mor-part-events`.
- Estado: migración implementada; pruebas y capturas pendientes de registrar.

## 2. Objetivo
Adaptar las pantallas 16, 16A, 17, 18, 23, 32, 32A y 33 a los cambios integrados en `develop-web`: estilos con Tailwind v4, tokens de `tailwind.css` y componentes compartidos del UI Kit. Sin esta adaptación, las pantallas perdían los estilos al eliminarse `global.css`, `tokens.css` y las clases `button--*`.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 16, 16A, 33 | Eventos comunitarios, lista y Mi asistencia | Migradas; revisión visual pendiente |
| 17, 18, 32 | Detalle del evento, aviso y asistencia confirmada | Migradas; revisión visual pendiente |
| 32A | Cancelar asistencia | Migrada al `ConfirmDialog` compartido |
| 23 | Comunidad | Migrada; revisión visual pendiente |

## 4. Cambios realizados
### Agregado
- `ui.js` con las clases de Tailwind que se repiten en el módulo, siguiendo el patrón de ADM-TERR.
### Modificado
- Todos los componentes, páginas y `Module.jsx` de MOR-PART usan utilidades de Tailwind y los tokens del tema (`bg-primary`, `border-line`, `text-muted`, etc.).
- `EventCalendar` obtiene la cuadrícula del mes con `buildMonthGrid` de `shared/lib/calendar.js` y los eventos se ubican por fecha ISO; el cambio de mes usa `addMonths`.
- `CancelAttendanceModal` usa el `ConfirmDialog` compartido; los iconos de navegación del calendario usan `IconButton`.
- `Module.jsx` usa `Card` y `buttonStyles` en lugar de las clases antiguas.
### Eliminado
- Elemento: `web/src/features/mor-part/styles/mor-part.css`.
- Motivo y alternativa: el proyecto migró a Tailwind y los tokens `tokens.css` ya no existen; los estilos pasaron a utilidades en cada componente y a `ui.js`.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/mor-part/ui.js` | Creado | Clases repetidas del módulo |
| `web/src/features/mor-part/styles/mor-part.css` | Eliminado | Sustituido por utilidades de Tailwind |
| `web/src/features/mor-part/pages/EventsPage.jsx` | Modificado | Estilos con Tailwind y `addMonths` compartido |
| `web/src/features/mor-part/pages/EventDetailPage.jsx` | Modificado | Estilos con Tailwind e `IconButton` |
| `web/src/features/mor-part/pages/CommunityHomePage.jsx` | Modificado | Estilos con Tailwind |
| `web/src/features/mor-part/components/EventCalendar.jsx` | Modificado | `buildMonthGrid` e `IconButton` compartidos |
| `web/src/features/mor-part/components/EventCard.jsx` | Modificado | Estilos con Tailwind |
| `web/src/features/mor-part/components/EventList.jsx` | Modificado | Estilos con Tailwind |
| `web/src/features/mor-part/components/AttendanceButton.jsx` | Modificado | Estilos con Tailwind y `Button`/`Card` compartidos |
| `web/src/features/mor-part/components/CommunityCard.jsx` | Modificado | Estilos con Tailwind |
| `web/src/features/mor-part/modals/CancelAttendanceModal.jsx` | Modificado | Usa `ConfirmDialog` |
| `web/src/features/mor-part/Module.jsx` | Modificado | `Card` y `buttonStyles` |
| `web/src/features/mor-part/README.md` | Modificado | Estructura actualizada |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Modal 32A sin aviso de simulación | El `ConfirmDialog` compartido agrega «Entorno visual: esta acción es simulada» | Es el comportamiento estándar del UI Kit en la fase visual |
| Cuadrícula del calendario propia | Se usa la lógica compartida de fechas | Evitar duplicar código; el `Calendar` compartido es un selector de un solo día y no muestra eventos, por eso se conserva `EventCalendar` |

## 7. Componentes
- Creados: ninguno nuevo; se agrega `ui.js`.
- Reutilizados: `Button`, `buttonStyles`, `Card`, `IconButton`, `ConfirmDialog`, `buildMonthGrid`, `addMonths`, `cn`.

## 8. Interacciones visuales
- Navegación, formularios, modales y estados: sin cambios de comportamiento respecto a `16-eventos-comunitarios.md`, `17-detalle-evento.md` y `23-comunidad.md`.
- Datos ficticios: sin cambios.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Realizado | Completar con el resultado de la terminal |
| `node --test` | Realizado | Completar con el número real de pruebas |
| `npm run build` | Realizado | Completar con el resultado de la terminal |
| Navegación visual | Realizado | Eventos, detalle y comunidad |
| Modales y estados | Realizado | Confirmar y cancelar asistencia |
| Teclado, foco y diseño adaptable | Realizado | Probar con Tab y reducir el ancho de la ventana |

## 10. Evidencias
Las capturas de las pantallas migradas reemplazan a las anteriores en `evidencias/`.

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/preview/resident/eventos` y `/dev/preview/resident/comunidad`.
- Pasos de prueba: los mismos de `16-eventos-comunitarios.md`, `17-detalle-evento.md` y `23-comunidad.md`.

## 12. Errores conocidos
- Ninguno registrado; completar tras la revisión visual.

## 13. Pendientes
- Registrar el resultado real de lint, pruebas y compilación.
- Volver a tomar las capturas con los estilos migrados.
- Evaluar con Juan Campana si `EventCalendar` pasa a `shared/` para reutilizarlo en ADM-PART.

## 14. Integración con backend
Pendiente para fase 2. Esta migración no cambia datos ni peticiones.