# ADM-INT · Red interbarrial (41 a EST)

## 1. Información general
- Responsable: Juan Campana
- Fecha: 15/12/2026
- Módulo: `web/src/features/adm-int`
- Rama: `develop-web`
- Estado: implementado con datos ficticios; pendiente de revisión visual

## 2. Objetivo
Vínculos entre barrios, solicitudes, alertas compartidas, mensajes entre presidencias y estadísticas interbarriales. Sin mensajería ni envíos reales.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 41 | Barrios vinculados (pestañas Vinculados y Pendientes) | Implementado |
| 41A | Detalle de vínculo | Implementado |
| 41B | Solicitud pendiente | Implementado |
| 41C | Confirmar cancelación | Implementado |
| 42 | Solicitar vinculación | Implementado como modal |
| 42A | Confirmar solicitud | Implementado |
| 43 | Revisar vinculación | Implementado como modal |
| 43A | Confirmar aprobación | Implementado |
| 43B | Confirmar rechazo (con motivo) | Implementado |
| 44 | Compartir alerta | Implementado como modal |
| 44A | Confirmar envío | Implementado |
| 45 | Mensajes entre presidencias | Implementado |
| 45A | Chat de solo lectura | Implementado |
| 46 | Estadísticas interbarriales | Implementado |
| EST | Notificaciones y errores | Implementado (catálogo con botones de simulación) |

## 4. Cambios realizados
### Agregado
- `pages/` (4), `components/` (6), `modals/` (10), `data/` (3) y `ui.js`; `tests/adm-int-data.test.js` (6 pruebas).
### Modificado
- `Module.jsx` con `ScreenViewer` y las 15 entradas. `README.md` actualizado.

## 5. Decisiones de privacidad y seguridad
- Los mensajes se pintan como texto (React los escapa); no hay HTML ni `dangerouslySetInnerHTML`. Una prueba revisa que los datos de ejemplo no lleven etiquetas.
- No hay indicadores de leído ni de entregado, y los textos no afirman que algo se envió o se entregó.
- Compartir alerta (44) pide solo tipo de alerta y una nota, con aviso de no incluir datos personales.
- 45A explica con texto por qué el chat es de solo lectura.
- Las estadísticas son agregadas por barrio.

## 6. Cambios respecto a los wireframes
No se revisaron los diseños de Figma. 42, 43 y 44 se hicieron como modales dentro de 41 (pregunta 9 al líder, pendiente).

## 7. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores | |
| `node --test` | 68 pruebas pasan (todo el repositorio) | 6 son de ADM-INT |
| `npm run build` | Correcto | |
| Render de servidor de las pantallas y modales en los 4 estados | Correcto | |
| Navegación visual, teclado y foco | **Pendiente** | |

## 8. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/adm-int`. Elegir la pantalla y el estado.

## 9. Huecos del backend anotados (no implementados)
- No existe endpoint para listar vínculos activos (solo solicitar, pendientes, aceptar y rechazar): la pestaña Vinculados usa datos ficticios.

## 10. Pendientes
- Revisión visual contra Figma y en navegador.
- Conectar 41, 45 y 46 al menú (45 y 46 no tienen entrada hoy; `src/app`, zona de Mateo).
