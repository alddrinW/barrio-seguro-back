# COMUNIDAD 46 — Solicitudes de obra

## 1. Información general
- Responsable: Juan Fuentes.
- Fecha: 26 de diciembre de 2026.
- Módulo: COMUNIDAD.
- Rama: `feature/web-comunidad-participacion`.
- Estado: implementado visualmente; integración con el layout del morador pendiente de Mateo; capturas pendientes de agregar.

## 2. Objetivo
Permitir al morador proponer una mejora de infraestructura, ver el avance de sus apoyos, respaldar las solicitudes de otros vecinos y seguir el estado de cada una.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 46 | Crear solicitud de obra | Implementada |
| 46A | Revisar solicitud (modal) | Implementada |
| 47 | Detalle y apoyo | Implementada |
| 47A | Confirmar apoyo (modal) | Implementada |
| 47B | Apoyo registrado (aviso) | Implementada |
| SOL | Mis solicitudes | Implementada |
| SOL-A | Todas las solicitudes | Implementada |

## 4. Cambios realizados
### Agregado
- Formulario de solicitud en dos tarjetas con título (máximo 80 caracteres), categoría, descripción (mínimo 20), ubicación, evidencias y enlace.
- Validaciones con mensajes por campo y aviso «Propón una necesidad real».
- «Usar mi ubicación» simulado: rellena un texto de ejemplo y aclara que no se usa el GPS.
- Imágenes simuladas (hasta 5, con opción de quitarlas) y enlaces que solo aceptan `https://` con dominio.
- Modal de revisión y aviso simulado al publicar.
- Detalle con estado, descripción, ubicación, categoría, creador y evidencias, más el panel «Respaldo ciudadano» con avance de apoyos.
- Flujo de apoyo: confirmar, aviso «Apoyo registrado», contador que pasa de 18 a 19 y botón «Apoyo registrado».
- Lista con avance, estado con icono y texto, y acceso al detalle; alterna entre «Mis solicitudes» y «Todas las solicitudes» y filtra por estado.
- Estados de carga, vacío y error de la lista.
### Modificado
- `CommunityTabs`: la pestaña «Solicitudes de obra» pasa de deshabilitada a activa.
### Eliminado
No aplica.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/comunidad/pages/CreateInfrastructureRequestPage.jsx` | Creado | Pantallas 46 y 46A |
| `web/src/features/comunidad/pages/InfrastructureDetailPage.jsx` | Creado | Pantallas 47, 47A y 47B |
| `web/src/features/comunidad/pages/MyRequestsPage.jsx` | Creado | Pantallas SOL y SOL-A |
| `web/src/features/comunidad/components/InfrastructureForm.jsx` | Creado | Formulario de solicitud |
| `web/src/features/comunidad/components/SupportProgress.jsx` | Creado | Avance de apoyos |
| `web/src/features/comunidad/components/RequestStatusBadge.jsx` | Creado | Estado de la solicitud con icono y texto |
| `web/src/features/comunidad/modals/ReviewRequestModal.jsx` | Creado | Modal 46A |
| `web/src/features/comunidad/modals/ConfirmSupportModal.jsx` | Creado | Modal 47A |
| `web/src/features/comunidad/data/mockInfrastructure.js` | Creado | Solicitudes, apoyos, filtros y validaciones |
| `web/src/features/comunidad/components/CommunityTabs.jsx` | Modificado | Pestaña de solicitudes activa |
| `web/tests/comunidad-solicitudes.test.js` | Creado | Pruebas de solicitudes, apoyos y formulario |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| «Mis solicitudes» y «Todas» con las mismas cinco filas | «Mis solicitudes» muestra cuatro | La de iluminación fue creada por otro vecino (Carlos M.), así que no es del usuario |
| «Usar mi ubicación» | Solo rellena un texto de ejemplo | No se usa el GPS en la fase visual |
| Carga de imágenes y enlaces | Se simulan con nombres de ejemplo; los enlaces exigen `https://` | No se sube ningún archivo |
| 47B como aviso con el contador sin cambio | El contador pasa a 19 al confirmar | Mostrar el efecto del apoyo |
| Botón «Apoyar solicitud» siempre disponible | Queda deshabilitado en solicitudes fuera de recolección o ya apoyadas | Un apoyo por vecino y solo mientras se recolectan firmas |
| Evidencias (Foto 1, Foto 2, Enlace) | Muestran un aviso de «Vista previa no disponible» | No se abren archivos ni enlaces en la demostración |
| 46A y 47A sin aviso de simulación | El `ConfirmDialog` compartido agrega «Entorno visual: esta acción es simulada» | Comportamiento estándar del UI Kit |

## 7. Componentes
- Creados: `CreateInfrastructureRequestPage`, `InfrastructureDetailPage`, `MyRequestsPage`, `InfrastructureForm`, `SupportProgress`, `RequestStatusBadge`, `ReviewRequestModal`, `ConfirmSupportModal`.
- Reutilizados: `Card`, `Button`, `buttonStyles`, `Field`, `Select`, `TextArea`, `IconButton`, `ConfirmDialog`, `Status`, `CommunityTabs`, `ListState`, `useToast`.

## 8. Interacciones visuales
- Navegación: SOL → «Nueva solicitud» (46); el ojo de cada fila abre el detalle (47); la flecha vuelve a la lista.
- Formularios y botones: «Revisar solicitud» valida el formulario; «Agregar imágenes» y «Agregar enlace» suman elementos simulados; «Apoyar solicitud» abre la confirmación.
- Modales y estados: 46A y 47A se cierran con Esc y quedan siempre montados; la lista tiene estados de carga, vacío y error.
- Datos ficticios: cinco solicitudes; el creador se muestra como «Carlos M.», sin direcciones de viviendas.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores reportados | Terminal del responsable |
| `node --test` | 85/85; 0 fallos | Incluye 9 pruebas nuevas de solicitudes |
| `npm run build` | Exitosa; 546 ms | Terminal del responsable |
| Navegación visual | Satisfactoria | Comprobada por el responsable con el visor de pantallas |
| Modales y estados | Satisfactoria | 46A, 47A y 47B comprobados; estados de la lista comprobados |
| Teclado, foco y diseño adaptable | REALIZADA

## 10. Evidencias

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/comunidad`.
- Pantalla: COMUNIDAD 46, 46A, 47, 47A, 47B, SOL y SOL-A.
- Pasos de prueba:
  1. En SOL, alternar «Todas las solicitudes» y «Mis solicitudes» y filtrar por estado.
  2. Abrir «Nueva solicitud», vaciar el título y pulsar «Revisar solicitud» para ver el error.
  3. Agregar imágenes hasta 5 y probar un enlace con `http://`.
  4. Revisar y publicar la propuesta.
  5. En el detalle de iluminación, pulsar «Apoyar solicitud» y confirmar.

## 12. Errores conocidos
- Las solicitudes y los apoyos no se conservan al cambiar de pantalla o recargar.

## 13. Pendientes
- Conectar la sección al layout del morador (Mateo).

## 14. Integración con backend
Pendiente para fase 2. Requerirá crear solicitudes, subir evidencias, registrar un único apoyo por vecino verificado, actualizar el avance, y generar y presentar el expediente. No se implementan peticiones ni permisos reales en esta entrega.
