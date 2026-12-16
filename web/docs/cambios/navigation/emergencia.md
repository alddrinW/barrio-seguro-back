# Modal global de emergencia (simulación)

## 1. Información general
- Responsable: Mateo Merchán
- Fecha: 15/12/2026
- Módulo: infraestructura compartida web
- Rama: `feature/web-navigation`
- Estado: implementado en entorno local; pendiente de revisión e integración por PR.

## 2. Objetivo
Ofrecer una interacción global de emergencia visible desde las secciones del morador, con confirmación y resultado ficticio, sin activar servicios reales.

## 3. Diseños implementados
Barra global del morador y propuesta de modal de confirmación y simulación completada. Relación con MOR-REP 35 y 36; no sustituye las referencias de Aidan ni implementa todo el flujo de emergencia.

## 4. Cambios realizados
- Agregado: diálogo nativo HTML, fondo atenuado, número ECU 911, aviso explícito de simulación, acciones cancelar/confirmar y estado de resultado.
- Modificado: controlador de la vista previa del morador.
- Eliminado: mensaje de demostración suelto bajo el contenido; reemplazado por el modal reutilizable. No se elimina el botón de emergencia.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| web/src/app/layouts/EmergencyDialog.jsx | Creado | Modal nativo con confirmación y resultado |
| web/src/app/layouts/emergency-dialog.css | Creado | Estilos y foco visible |
| web/src/app/layouts/ResidentLayoutPreview.jsx | Modificado | Control del estado del modal |

## 6. Cambios respecto a wireframes
Una única ventana reutilizable en vez de duplicar el flujo en cada pantalla. Textos explícitos de demostración para impedir confusión con una alerta real. Colores suaves locales de estado por coordinar con el UI Kit.

## 7. Componentes
EmergencyDialog, ResidentLayout, iconos Lucide, tokens CSS y elemento nativo `dialog`. Estado `null`, `confirm` y `completed`.

## 8. Interacciones visuales
Botón rojo abre confirmación; simular registro muestra resultado; Cancelar, X, Escape y Entendido solicitan cierre según el código. El diálogo usa `showModal`, `close`, IDs accesibles y foco en el título. No se ejecutan llamadas, geolocalización, envíos de notificaciones ni peticiones API.

## 9. Pruebas realizadas
- Capturas de confirmación y simulación completada: verificadas visualmente.
- ESLint: sin errores reportados; pruebas base: 4/4; build: exitoso (1.61 s) antes de añadir pruebas de navegación.
- Teclado, restauración de foco, bloqueo del fondo, reapertura, diferentes secciones y ausencia de tráfico de red: comprobaciones manuales finales pendientes de registrar con evidencia. No existen aún pruebas automatizadas del diálogo.

## 10. Evidencias
![Confirmación de emergencia](evidencias/emergencia-confirmacion.webp)

![Resultado ficticio](evidencias/emergencia-resultado.webp)

## 11. Visualización
Abrir `/dev/preview/resident/inicio`, pulsar EMERGENCIA, comprobar Cancelar y reabrir para seleccionar Simular registro de emergencia. Cerrar con Entendido y repetir desde otra sección.

## 12. Pendientes y limitaciones
Coordinar con Aidan el flujo definitivo de MOR-REP, unificar componentes con UI Kit y verificar accesibilidad. Las capturas tienen encuadres diferentes; comprobar que al confirmar no se produzca desplazamiento o cambio de tamaño no deseado del layout. La simulación no constituye un servicio de emergencia.

## 13. Backend
Pendiente de fase 2. No hay registro real ni contacto con ECU 911.
