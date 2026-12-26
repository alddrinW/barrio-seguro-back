# COMUNIDAD 43 — Votaciones, voto y resultados

## 1. Información general
- Responsable: Juan Fuentes.
- Fecha: 26 de diciembre de 2026.
- Módulo: COMUNIDAD.
- Rama: `feature/web-comunidad-participacion`.
- Estado: implementado visualmente; integración con el layout del morador pendiente de Mateo; capturas pendientes de agregar.

## 2. Objetivo
Permitir al morador ver las consultas del barrio, emitir un voto privado en las que están abiertas, recibir un comprobante y consultar los resultados agregados de las cerradas.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 43 | Votaciones disponibles | Implementada |
| 44 | Emitir voto (modal) | Implementada |
| 44A | Confirmar voto (modal) | Implementada |
| 44B | Comprobante de voto (modal) | Implementada |
| 45 | Resultados de votaciones | Implementada |

## 4. Cambios realizados
### Agregado
- Cinco consultas ficticias con estado Abierta, Cerrada o Anulada, fecha de cierre y estado de participación.
- Acción según el estado: «Participar», «Ver resultados» o «No disponible».
- Flujo de voto en tres pasos: elegir una respuesta, confirmarla y recibir un comprobante de ejemplo (VOT-018).
- Validación: no se puede revisar el voto sin elegir una respuesta.
- Al confirmar, la consulta pasa a «Ya votaste» y su botón queda como «Voto registrado».
- Resultados agregados con total de votos, porcentajes, barras de avance y «Opción más votada». No hay votos individuales.
- Estados de carga, vacío y error de la lista.
### Modificado
No aplica.
### Eliminado
No aplica.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/comunidad/pages/PollsPage.jsx` | Creado | Pantalla 43 y control del flujo 44, 44A y 44B |
| `web/src/features/comunidad/pages/PollResultsPage.jsx` | Creado | Pantalla 45 |
| `web/src/features/comunidad/components/PollCard.jsx` | Creado | Tarjeta de votación con su acción |
| `web/src/features/comunidad/components/PollStatusBadge.jsx` | Creado | Insignia de estado con icono y texto |
| `web/src/features/comunidad/components/VoteResults.jsx` | Creado | Resultados con barras de avance |
| `web/src/features/comunidad/modals/VoteModal.jsx` | Creado | Modal 44 |
| `web/src/features/comunidad/modals/ConfirmVoteModal.jsx` | Creado | Modal 44A |
| `web/src/features/comunidad/modals/VoteReceiptModal.jsx` | Creado | Modal 44B |
| `web/src/features/comunidad/data/mockPolls.js` | Creado | Consultas, resultados y reglas de voto |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Consultas 1 y 2 sin opciones visibles | Se inventan opciones y resultados ficticios | Poder probar el voto y los resultados de más de una consulta |
| Consulta abierta tras votar sin diseño | El botón queda como «Voto registrado» deshabilitado | Reflejar la regla de un voto por consulta |
| 44A sin aviso de simulación | El `ConfirmDialog` compartido agrega «Entorno visual: esta acción es simulada» | Comportamiento estándar del UI Kit |
| Sin error si no se elige una respuesta | Se agrega «Elige una respuesta para continuar.» | Evitar un voto vacío |
| «Ver resultados» sin destino por consulta | Enlaza a `?pantalla=45&poll=<id>` | La pantalla 45 muestra la consulta elegida |
| «Cancelar» en 44A | Vuelve al paso 44 | Permitir corregir la elección |

## 7. Componentes
- Creados: `PollsPage`, `PollResultsPage`, `PollCard`, `PollStatusBadge`, `VoteResults`, `VoteModal`, `ConfirmVoteModal`, `VoteReceiptModal`.
- Reutilizados: `Card`, `Button`, `buttonStyles`, `Modal`, `ConfirmDialog`, `Status`, `CommunityTabs`, `ListState`.

## 8. Interacciones visuales
- Navegación: «Ver resultados» abre la 45; la flecha vuelve a la 43.
- Formularios y botones: opciones de respuesta como botones de radio; «Revisar voto» valida la elección.
- Modales y estados: los tres modales se encadenan, se cierran con Esc y quedan siempre montados; la lista tiene estados de carga, vacío y error.
- Datos ficticios: consultas y resultados sin votos individuales; el comprobante VOT-018 no identifica la opción elegida.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores reportados | Terminal del responsable |
| `node --test` | 85/85; 0 fallos | Incluye pruebas de reglas de voto y resultados |
| `npm run build` | Exitosa; 546 ms | Terminal del responsable |
| Navegación visual | Satisfactoria | Comprobada por el responsable con el visor de pantallas |
| Modales y estados | Satisfactoria | Flujo 44, 44A y 44B completo; estados de la lista comprobados |
| Teclado, foco y diseño adaptable | REALIZADA

## 10. Evidencias


## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/comunidad`.
- Pantalla: COMUNIDAD 43, 44, 44A, 44B y 45.
- Pasos de prueba:
  1. En la 43, pulsar «Participar» en «Prioridad de mejoras para el parque Jipiro».
  2. Pulsar «Revisar voto» sin elegir nada y comprobar el error.
  3. Elegir una respuesta, revisar, confirmar y ver el comprobante.
  4. Volver y comprobar que la consulta muestra «Voto registrado».
  5. Pulsar «Ver resultados» en una consulta cerrada.

## 12. Errores conocidos
- El voto no se conserva al cambiar de pantalla o recargar.

## 13. Pendientes
- Conectar la sección al layout del morador (Mateo).

## 14. Integración con backend
Pendiente para fase 2. Requerirá verificar al vecino, registrar un único voto por consulta, emitir el comprobante y devolver solo resultados agregados. No se implementan peticiones ni permisos reales en esta entrega.
