# MOR-PART 17 — Detalle del evento y asistencia

## 1. Información general
- Responsable: Juan Fuentes.
- Fecha: 15 de diciembre de 2026.
- Módulo: MOR-PART.
- Rama: `feature/web-mor-part-events`.
- Estado: implementado visualmente; pruebas y capturas pendientes de registrar.

## 2. Objetivo
Mostrar la información de un evento y permitir al morador confirmar o cancelar su asistencia, con avisos claros en cada paso.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 17 | Detalle del evento | Implementada; revisión visual final pendiente |
| 18 | Notificación de asistencia | Implementada como aviso dentro de la página |
| 32 | Asistencia confirmada | Implementada; revisión visual final pendiente |
| 32A | Cancelar asistencia (modal) | Implementada; revisión visual final pendiente |

## 4. Cambios realizados
### Agregado
- Página de detalle con fecha, hora, lugar, organizador y descripción.
- Panel de asistencia con tres estados: confirmar, asistencia confirmada y no disponible.
- Aviso verde «Asistencia confirmada» que se puede cerrar.
- Modal de cancelación con cierre por botón, por la X y con la tecla Esc.
- Cálculo de cupos disponibles con datos ficticios.
### Modificado
- Se reutiliza `EventsPage.jsx` para leer el parámetro `?evento=<id>` y mostrar el detalle en la misma ruta.
### Eliminado
No aplica.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/mor-part/pages/EventDetailPage.jsx` | Creado | Pantallas 17, 18 y 32 |
| `web/src/features/mor-part/components/AttendanceButton.jsx` | Creado | Panel de asistencia con sus estados |
| `web/src/features/mor-part/modals/CancelAttendanceModal.jsx` | Creado | Modal 32A con `<dialog>` nativo |
| `web/src/features/mor-part/pages/EventsPage.jsx` | Creado | Controla el detalle y la asistencia (ver `16-eventos-comunitarios.md`) |
| `web/src/features/mor-part/data/mockEvents.js` | Creado | Datos y funciones de formato compartidos con la pantalla 16 |
| `web/src/features/mor-part/styles/mor-part.css` | Creado | Estilos compartidos con la pantalla 16 |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| 18 como notificación aislada | Se muestra como aviso en la parte superior del detalle | Es el lugar donde ocurre la acción; además se anuncia con una región accesible |
| 32A como modal sobre la pantalla | Se usa el elemento `<dialog>` nativo | Bloquea el fondo, mantiene el foco dentro y cierra con Esc sin dependencias nuevas |
| Evento sin fecha ni lugar | Botón de asistencia deshabilitado con el texto «Inscripción por confirmar» | Evitar confirmar un evento sin datos definidos |
| Sin estado de cupos agotados | Se agrega «Cupos agotados» con el botón deshabilitado | Cubrir el caso en que no quedan cupos |
| Nota «La lista de asistentes no es pública» | Se conserva en todos los estados | Privacidad indicada en el diseño |

## 7. Componentes
- Creados: `EventDetailPage`, `AttendanceButton`, `CancelAttendanceModal`.
- Reutilizados: `Button`, `Card`, `getResidentPath`, `ResidentLayout`, `EmergencyDialog`, variables de `tokens.css` e iconos Lucide.

## 8. Interacciones visuales
- Navegación: la flecha vuelve a `/dev/preview/resident/eventos`; un identificador inexistente muestra «No encontramos este evento».
- Formularios y botones: «Confirmar mi asistencia» y «Cancelar asistencia»; los cupos se actualizan al confirmar.
- Modales y estados: aviso de confirmación cerrable; modal de cancelación con tres formas de cierre.
- Datos ficticios: el Taller de uso responsable tiene 40 cupos y 12 inscritos.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Pendiente | Completar con el resultado de la terminal |
| `node --test` | Pendiente | Completar; incluye `mor-part-events.test.js` |
| `npm run build` | Pendiente | Completar con el resultado de la terminal |
| Navegación visual | Pendiente | Entrar desde calendario, lista y Mi asistencia |
| Modales y estados | Pendiente | Confirmar, cancelar, cerrar con Esc y evento por confirmar |
| Teclado, foco y diseño adaptable | Pendiente | Probar el foco en el modal y reducir el ancho de la ventana |

## 10. Evidencias
![Detalle del evento](evidencias/17-detalle.png)

![Asistencia confirmada con aviso](evidencias/32-asistencia-confirmada.png)

![Modal cancelar asistencia](evidencias/32A-cancelar-asistencia.png)

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/preview/resident/eventos?evento=taller-uso-responsable`.
- Pantalla: Detalle del evento.
- Pasos de prueba:
  1. Abrir la ruta y comprobar «28 de 40 cupos disponibles».
  2. Pulsar «Confirmar mi asistencia» y revisar el aviso y el panel de asistencia confirmada.
  3. Pulsar «Cancelar asistencia» y cerrar el modal con Esc.
  4. Repetir y confirmar la cancelación.
  5. Abrir `?evento=jornada-espacios-publicos` y comprobar el botón deshabilitado.

## 12. Errores conocidos
- El estado de asistencia no se conserva al recargar la página.
- El aviso de confirmación no se cierra solo.

## 13. Pendientes
- Registrar el resultado real de lint, pruebas y compilación.
- Agregar las capturas en `evidencias/`.
- Confirmar con el líder si el aviso 18 debe ser una notificación global del layout.

## 14. Integración con backend
Pendiente para fase 2. Requerirá confirmar y cancelar asistencia, y la validación de cupos en el servidor. No se implementan peticiones ni permisos reales en esta entrega.