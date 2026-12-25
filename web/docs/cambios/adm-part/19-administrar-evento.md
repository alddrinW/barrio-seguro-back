# ADM-PART 19 — Administrar evento

## 1. Información general
- Responsable: Juan Fuentes.
- Fecha: 25 de diciembre de 2026.
- Módulo: ADM-PART (carpeta `events/`).
- Rama: `feature/web-adm-part-events`.
- Estado: implementado visualmente; integración en `Module.jsx` pendiente de Mateo; capturas pendientes de agregar.

## 2. Objetivo
Dar a la directiva una vista de gestión de un evento: su resumen, los participantes confirmados, el historial y las acciones para editarlo, cambiar su estado o cancelarlo.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 19 | Administrar evento | Implementada |
| 19A | Cambiar estado (modal) | Implementada |
| 19B | Cancelar evento (modal) | Implementada |

## 4. Cambios realizados
### Agregado
- Tarjeta de resumen del evento con código, fecha, horario, lugar, sector y descripción.
- Indicadores de confirmados sobre cupo, organizador y fecha del recordatorio a inscritos.
- Tabla de participantes confirmados con la indicación «Solo personal autorizado» y el conteo «Mostrando 3 de 32 inscritos».
- Historial del evento con una línea de tiempo de tres registros.
- Modal de cambio de estado: solo ofrece los estados siguientes válidos y exige motivo.
- Modal de cancelación: avisa cuántas personas inscritas serán notificadas y exige motivo.
- Avisos simulados al confirmar cada acción y estados de carga, vacío y error de la tabla.
### Modificado
No aplica.
### Eliminado
No aplica.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/adm-part/events/pages/ManageEventPage.jsx` | Creado | Pantallas 19, 19A y 19B |
| `web/src/features/adm-part/events/components/AttendeeTable.jsx` | Creado | Tabla de participantes confirmados |
| `web/src/features/adm-part/events/components/EventStatusSelector.jsx` | Creado | Selector de nuevo estado |
| `web/src/features/adm-part/events/modals/ChangeEventStatusModal.jsx` | Creado | Modal 19A |
| `web/src/features/adm-part/events/modals/CancelEventModal.jsx` | Creado | Modal 19B |
| `web/src/features/adm-part/events/data/mockAdminEvents.js` | Creado | Evento, participantes e historial ficticios (ver 16) |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Un solo distintivo «Publicado» | Se muestran «Publicado» y el estado del ciclo del evento («Programado») | La lista (16) y el cambio de estado (19A) usan el estado del ciclo; así las pantallas son coherentes entre sí |
| Selector de estado con cualquier opción | Solo estados siguientes válidos (Programado → En curso → Finalizado); la cancelación va por 19B | Evitar transiciones inválidas |
| Estado final sin opciones | Mensaje «Este evento ya no admite cambios de estado» | Cubrir eventos finalizados o cancelados |
| Tabla con tres participantes | Se mantiene y se agrega «Mostrando 3 de 32 inscritos» | Aclarar que es una muestra |
| Modales sin aviso de simulación | Se usa un aviso emergente «(simulación)» al confirmar | Dejar claro que no se guarda ni se notifica nada |

## 7. Componentes
- Creados: `ManageEventPage`, `AttendeeTable`, `EventStatusSelector`, `ChangeEventStatusModal`, `CancelEventModal`.
- Reutilizados: `PageHeader`, `Card`, `KpiCard`, `Timeline`, `DataTable`, `Select`, `TextArea`, `Button`, `Modal`, `Status`, `buttonStyles`, `useToast`, `EventStatusBadge`.

## 8. Interacciones visuales
- Navegación: la flecha vuelve a la lista; «Editar evento» abre la pantalla 18.
- Formularios y botones: «Cambiar estado» y «Cancelar evento» abren sus modales; ambos exigen motivo.
- Modales y estados: se cierran con Esc, con la X o con el botón de volver; muestran error si falta el motivo; la tabla tiene estados de carga, vacío y error.
- Datos ficticios: participantes Ana Torres, Diego Paredes y Lucía Herrera, tomados del diseño. No son personas reales.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores reportados | Terminal del responsable |
| `node --test` | 76/76; 0 fallos | Incluye pruebas de transiciones de estado |
| `npm run build` | Exitosa; 760 ms | Terminal del responsable |
| Navegación visual | Satisfactoria | Comprobada por el responsable con el visor de pantallas |
| Modales y estados | Satisfactoria | 19A y 19B abren, validan el motivo y se cierran |
| Teclado, foco y diseño adaptable | Completado |

## 10. Evidencias

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/adm-part` con `eventScreens` en el visor (ver `16-eventos-administracion.md`).
- Pantalla: ADM-PART 19, 19A y 19B.
- Pasos de prueba:
  1. Abrir 19 y revisar el resumen, los indicadores, los participantes y el historial.
  2. Pulsar «Cambiar estado», dejar el motivo vacío y confirmar para ver el error; luego escribirlo y confirmar.
  3. Pulsar «Cancelar evento» y comprobar el aviso de 32 personas inscritas.
  4. Cambiar el visor a Vacío y a Error.

## 12. Errores conocidos
- Los cambios de estado y la cancelación no modifican el evento mostrado; solo avisan.

## 13. Pendientes
## 14. Integración con backend
Pendiente para fase 2. Requerirá cambiar el estado, cancelar el evento, registrar el historial y notificar a los inscritos, además de limitar la lista de participantes al personal autorizado. No se implementan peticiones ni permisos reales en esta entrega.
