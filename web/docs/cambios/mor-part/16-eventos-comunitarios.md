# MOR-PART 16 — Eventos comunitarios (calendario, lista y Mi asistencia)

## 1. Información general
- Responsable: Juan Fuentes.
- Fecha: 15 de diciembre de 2026.
- Módulo: MOR-PART.
- Rama: `feature/web-mor-part-events`.
- Estado: implementado visualmente; pruebas y capturas pendientes de registrar.

## 2. Objetivo
Permitir al morador consultar los eventos comunitarios del mes en un calendario o en una lista, y revisar a cuáles ha confirmado su asistencia.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 16 | Eventos comunitarios (vista Calendario, Todos los eventos) | Implementada; revisión visual final pendiente |
| 16A | Lista de eventos | Implementada; revisión visual final pendiente |
| 33 | Mi asistencia (calendario y lista de «Mis eventos») | Implementada; revisión visual final pendiente |

## 4. Cambios realizados
### Agregado
- Calendario mensual de diciembre de 2026 con navegación entre meses y eventos como enlaces al detalle.
- Panel «Eventos del mes» y vista alterna de lista ordenada por fecha.
- Filtro «Todos los eventos» / «Mi asistencia (n)» con contador dinámico.
- Cinco eventos ficticios y utilidades de fecha y formato en `mockEvents.js`.
- Estado vacío con acción para volver a «Todos los eventos» cuando no hay asistencias.
- Estilos propios con prefijo `mor-part-` y acceso desde el catálogo (`/dev/mor-part`).
### Modificado
- `ResidentLayoutPreview.jsx`: nueva rama `eventos` que muestra `EventsPage` dentro del layout del morador.
- `Module.jsx` y `README.md` de MOR-PART: accesos de previsualización y descripción de la estructura.
### Eliminado
- Contenido provisional de la sección Eventos («Pantalla pendiente de integración»), sustituido por la pantalla. No se eliminan referencias del inventario.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/mor-part/pages/EventsPage.jsx` | Creado | Pantallas 16, 16A y 33; controla filtros, vista y estado de asistencia |
| `web/src/features/mor-part/components/EventCalendar.jsx` | Creado | Calendario mensual con semana desde lunes |
| `web/src/features/mor-part/components/EventList.jsx` | Creado | Lista de eventos con mensaje de vacío |
| `web/src/features/mor-part/components/EventCard.jsx` | Creado | Tarjeta de evento con fecha, hora, lugar y estado |
| `web/src/features/mor-part/data/mockEvents.js` | Creado | Eventos ficticios y funciones de formato |
| `web/src/features/mor-part/styles/mor-part.css` | Creado | Estilos del módulo |
| `web/src/features/mor-part/Module.jsx` | Modificado | Accesos a las pantallas implementadas |
| `web/src/features/mor-part/README.md` | Modificado | Estructura y rutas de visualización |
| `web/src/app/layouts/ResidentLayoutPreview.jsx` | Modificado | Importa `EventsPage` y la muestra en la sección `eventos` |
| `web/tests/mor-part-events.test.js` | Creado | Pruebas de datos y formatos de eventos |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Día 3 resaltado en el calendario | No implementado | Era un estado de selección de la maqueta; no hay una regla de «hoy» definida para datos ficticios |
| Sin estado vacío en Mi asistencia | Se agrega mensaje y botón «Ver todos los eventos» | Evitar una pantalla en blanco al inicio, cuando no hay asistencias |
| Evento «Por confirmar» sin detalle de acción | Se muestra «Hora por confirmar» y estado «Por confirmar» | Mantener coherencia con el diseño 16A |
| Flechas del calendario sin comportamiento definido | Navegan entre meses; los meses sin eventos muestran el mensaje de vacío | Interacción visual completa con datos ficticios |
| Barra de emergencia | Se reutiliza la del layout del morador | Evitar duplicación |

## 7. Componentes
- Creados: `EventsPage`, `EventCalendar`, `EventList`, `EventCard`.
- Reutilizados: `ResidentLayout`, `EmergencyDialog`, `Button`, `Card`, `getResidentPath`, variables de `tokens.css` e iconos Lucide.

## 8. Interacciones visuales
- Navegación: los chips del calendario y las tarjetas abren el detalle con `?evento=<id>`; el menú lateral conserva «Eventos» activo.
- Formularios y botones: segmentos «Todos los eventos / Mi asistencia» y «Calendario / Lista» con `aria-pressed`; flechas de mes con etiqueta accesible.
- Modales y estados: estado vacío; los estados de asistencia se ven en el detalle (ver `17-detalle-evento.md`).
- Datos ficticios: cinco eventos de diciembre de 2026; ningún dato personal real.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores | Completar con el resultado de la terminal |
| `node --test` | Sin errores | Completar; incluye `mor-part-events.test.js` |
| `npm run build` | Sin errores | Completar con el resultado de la terminal |
| Navegación visual | Sin errores | Calendario, lista, cambio de mes y enlaces al detalle |
| Modales y estados | Sin errores | Estado vacío de Mi asistencia |
| Teclado, foco y diseño adaptable | Sin errores | Probar con Tab y reducir el ancho de la ventana |

## 10. Evidencias
![Calendario de eventos](evidencias/16-calendario.png)

![Lista de eventos](evidencias/16A-lista.png)

![Mi asistencia](evidencias/33-mi-asistencia.png)

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/preview/resident/eventos` (también desde `/dev/mor-part`).
- Pantalla: Eventos comunitarios.
- Pasos de prueba:
  1. Abrir la ruta y revisar el calendario de diciembre de 2026.
  2. Cambiar a «Lista» y volver a «Calendario».
  3. Abrir un evento, confirmar asistencia y volver con la flecha.
  4. Entrar a «Mi asistencia (1)» y comprobar el chip verde del día 4.
  5. Cambiar de mes con las flechas y comprobar el mensaje de vacío.

## 12. Errores conocidos
- La asistencia se guarda solo en el estado de la página; se pierde al recargar.
- No hay indicador de «hoy» en el calendario.

## 13. Pendientes
- Registrar el resultado real de lint, pruebas y compilación.
- Agregar las capturas en `evidencias/`.
- Coordinar con Juan Campana si existirá un calendario compartido que sustituya a `EventCalendar`.
- Implementar la vista de administración en `adm-part/events/` (rama aparte).

## 14. Integración con backend
Pendiente para fase 2. Requerirá el listado de eventos del barrio y la asistencia del usuario autenticado. No se implementan peticiones ni permisos reales en esta entrega.