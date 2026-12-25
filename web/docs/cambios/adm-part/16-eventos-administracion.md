# ADM-PART 16 — Eventos comunitarios (lista y calendario administrativo)

## 1. Información general
- Responsable: Juan Fuentes.
- Fecha: 25 de diciembre de 2026.
- Módulo: ADM-PART (carpeta `events/`).
- Rama: `feature/web-adm-part-events`.
- Estado: implementado visualmente; integración en `Module.jsx` pendiente de Mateo; capturas pendientes de agregar.

## 2. Objetivo
Permitir a la directiva consultar los eventos del barrio en una tabla con filtros o en un calendario mensual, y entrar a administrar cada evento o crear uno nuevo.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 16 | Eventos comunitarios (vista Lista, con búsqueda y filtros) | Implementada |
| 16A | Calendario administrativo (vista Calendario) | Implementada |

## 4. Cambios realizados
### Agregado
- Tabla de eventos con búsqueda por nombre o código, y filtros de tipo, estado y mes.
- Resumen por estado («3 programados · 0 en curso · 0 finalizados · 0 cancelados») que cambia con los filtros.
- Calendario mensual con navegación de mes; cada evento enlaza a su pantalla de administración.
- Estados de carga, vacío y error de la tabla (con el visor de pantallas).
- Cuatro eventos ficticios (tres en noviembre y uno en diciembre) para probar los filtros.
- `screens.js` con las 11 pantallas del módulo para el visor de Mateo.
### Modificado
No aplica.
### Eliminado
No aplica.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/adm-part/events/pages/AdminEventsPage.jsx` | Creado | Pantallas 16 y 16A |
| `web/src/features/adm-part/events/components/AdminEventCalendar.jsx` | Creado | Calendario mensual con eventos |
| `web/src/features/adm-part/events/components/EventStatusBadge.jsx` | Creado | Insignia de estado con icono y texto |
| `web/src/features/adm-part/events/data/mockAdminEvents.js` | Creado | Eventos ficticios, filtros y resumen |
| `web/src/features/adm-part/events/ui.js` | Creado | Clases de Tailwind repetidas |
| `web/src/features/adm-part/events/screens.js` | Creado | Listado de pantallas para el `ScreenViewer` |
| `web/tests/adm-part-events.test.js` | Creado | Pruebas de datos, filtros y validaciones |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Etiqueta visible «Buscar evento» sobre el campo | El `SearchField` compartido la mantiene como etiqueta accesible y muestra el texto de ayuda dentro del campo | Reutilizar el componente del UI Kit |
| Pestañas Grupos, Votaciones y Solicitudes de obra | Se muestran deshabilitadas | Esas pantallas pertenecen a otro responsable; se conectan al integrar el módulo |
| Un solo evento por mes visible en diciembre | Se agrega EV-004 (16 dic.) | Mostrar que el filtro de mes funciona |
| Lista sin estados de carga, vacío o error | Se agregan los tres estados | Criterio de aceptación del proyecto |
| Chips del calendario sin destino | Enlazan a Administrar evento | Completar el flujo 16A → 19 |

## 7. Componentes
- Creados: `AdminEventsPage`, `AdminEventCalendar`, `EventStatusBadge`.
- Reutilizados: `PageHeader`, `SearchField`, `Select`, `DataTable`, `Card`, `Button`, `IconButton`, `Status`, `buttonStyles`, `buildMonthGrid`, `addMonths`, `cn`.

## 8. Interacciones visuales
- Navegación: «Crear evento» abre la pantalla 17; el icono de ojo y los chips del calendario abren la pantalla 19.
- Formularios y botones: filtros combinables; «Limpiar filtros» los vacía; el cambio Calendario / Lista usa `aria-pressed`.
- Modales y estados: no aplica en estas pantallas; se prueban carga, vacío y error de la tabla.
- Datos ficticios: eventos EV-001 a EV-004, sin datos reales.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores reportados | Terminal del responsable |
| `node --test` | 76/76; 0 fallos | Incluye 8 pruebas nuevas de `adm-part-events.test.js` |
| `npm run build` | Exitosa; 760 ms | Terminal del responsable |
| Navegación visual | Satisfactoria | Comprobada por el responsable con el visor de pantallas |
| Modales y estados | No aplica | Estas pantallas no tienen modales; estados de la tabla comprobados |
| Teclado, foco y diseño adaptable | Comprobado | 

## 10. Evidencias
![Lista de eventos](evidencias/16-lista.png)

![Calendario administrativo](evidencias/16a-calendario.png)

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/adm-part`. Mientras `Module.jsx` no incluya `eventScreens`, agregar de forma temporal, sin subirlo, `<ScreenViewer screens={eventScreens} />` con `import { eventScreens } from './events/screens.js'`.
- Pantalla: ADM-PART 16 y 16A.
- Pasos de prueba:
  1. Abrir 16 y filtrar por texto, tipo y estado.
  2. Cambiar el mes a Diciembre 2026 y comprobar que queda un evento.
  3. Pulsar «Limpiar filtros».
  4. Cambiar a Calendario y moverse entre meses.
  5. Alternar los estados Cargando, Vacío y Error del visor.

## 12. Errores conocidos
- Las pestañas de otras secciones no navegan hasta la integración del módulo.

## 13. Pendientes
- Mateo debe conectar `eventScreens` en el `Module.jsx` de ADM-PART.

## 14. Integración con backend
Pendiente para fase 2. Requerirá el listado de eventos por barrio con filtros y los permisos de la directiva. No se implementan peticiones ni permisos reales en esta entrega.
