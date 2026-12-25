# ADM-PART 17 y 18 — Crear y editar evento

## 1. Información general
- Responsable: Juan Fuentes.
- Fecha: 25 de diciembre de 2026.
- Módulo: ADM-PART (carpeta `events/`).
- Rama: `feature/web-adm-part-events`.
- Estado: implementado visualmente; integración en `Module.jsx` pendiente de Mateo; capturas pendientes de agregar.

## 2. Objetivo
Permitir a la directiva crear un evento y editarlo con el mismo formulario, validando los datos antes de publicar y pidiendo confirmación en cada paso.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 17 | Crear evento | Implementada |
| 17A | Seleccionar ubicación (modal) | Implementada |
| 17B | Revisar publicación (modal) | Implementada |
| 29 | Validaciones del evento | Implementada |
| 18 | Editar evento | Implementada |
| 18A | Confirmar cambios (modal) | Implementada |

## 4. Cambios realizados
### Agregado
- Formulario en dos tarjetas («Datos del evento» y «Ubicación y participación») reutilizado para crear y editar.
- Validaciones con los mensajes del diseño: título mínimo 5 caracteres, descripción mínima de 20, fin posterior al inicio, dirección obligatoria y punto verificado.
- Validaciones adicionales: tipo, inicio y fin, sector, cupo mayor a 0, responsable y, al editar, motivo del cambio y cupo no menor al número de inscritos (32).
- Modal de ubicación con puntos verificados y mapa ilustrativo.
- Modal de revisión de publicación y de confirmación de cambios, con un mismo componente.
- Avisos simulados al guardar borrador, publicar y guardar cambios.
### Modificado
No aplica.
### Eliminado
No aplica.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/adm-part/events/pages/CreateEventPage.jsx` | Creado | Pantallas 17, 29 y 18 según `mode` |
| `web/src/features/adm-part/events/components/EventForm.jsx` | Creado | Formulario reutilizado para crear y editar |
| `web/src/features/adm-part/events/modals/SelectLocationModal.jsx` | Creado | Modal 17A |
| `web/src/features/adm-part/events/modals/ReviewEventModal.jsx` | Creado | Modales 17B y 18A |
| `web/src/features/adm-part/events/data/mockAdminEvents.js` | Creado | Valores de ejemplo y `validateEvent` (ver 16) |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Fechas como «28/11/2026 · 09:00» | Campos nativos `datetime-local` | Reutilizar un control accesible sin dependencias nuevas; el formato exacto depende del navegador |
| Modales 17B y 18A solo con texto | El `ConfirmDialog` compartido agrega «Entorno visual: esta acción es simulada» | Comportamiento estándar del UI Kit en la fase visual |
| Mapa de 17A | Mapa ilustrativo simple con un punto | No se usa cartografía real en esta fase |
| Lista de ubicaciones | El modal solo ofrece puntos verificados; el formulario también lista los no verificados para mostrar el error | Reproduce la pantalla 29 |
| Guardar borrador sin respuesta | Muestra un aviso simulado | Dar retroalimentación sin guardar nada real |

## 7. Componentes
- Creados: `CreateEventPage`, `EventForm`, `SelectLocationModal`, `ReviewEventModal`.
- Reutilizados: `PageHeader`, `Card`, `Field`, `Select`, `TextArea`, `Button`, `Modal`, `ConfirmDialog`, `buttonStyles`, `useToast`.

## 8. Interacciones visuales
- Navegación: la flecha y «Cancelar» vuelven a la lista (crear) o a Administrar evento (editar).
- Formularios y botones: «Revisar y publicar» valida; si hay errores los muestra, y si no abre el modal 17B. «Revisar y guardar» hace lo mismo en edición.
- Modales y estados: 17A cambia el punto del formulario; 17B y 18A confirman y muestran un aviso simulado; se cierran con Esc.
- Datos ficticios: formulario de ejemplo de la Minga barrial, sin personas reales.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores reportados | Terminal del responsable |
| `node --test` | 76/76; 0 fallos | Incluye las pruebas de validación del formulario |
| `npm run build` | Exitosa; 760 ms | Terminal del responsable |
| Navegación visual | Satisfactoria | Comprobada por el responsable con el visor de pantallas |
| Modales y estados | Satisfactoria | 17A, 17B y 18A abren y cierran; errores de la pantalla 29 visibles |
| Teclado, foco y diseño adaptable | Completado |

## 10. Evidencias


## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/adm-part` con `eventScreens` en el visor (ver `16-eventos-administracion.md`).
- Pantalla: ADM-PART 17, 17A, 17B, 29, 18 y 18A.
- Pasos de prueba:
  1. En 17, pulsar «Revisar y publicar» y confirmar en 17B.
  2. Pulsar «Seleccionar ubicación», elegir otro punto y usarlo.
  3. En 29, corregir un campo y comprobar que su error desaparece al enviar.
  4. En 18, bajar el cupo a menos de 32 y vaciar el motivo del cambio.

## 12. Errores conocidos
- El formulario no conserva los datos al recargar la página.

## 13. Pendientes
- Confirmar el comportamiento de teclado y de pantallas pequeñas.

## 14. Integración con backend
Pendiente para fase 2. Requerirá crear, publicar y editar eventos, registrar el motivo del cambio y notificar a los inscritos, además de leer los puntos públicos verificados de ADM-TERR. No se implementan peticiones ni permisos reales en esta entrega.
