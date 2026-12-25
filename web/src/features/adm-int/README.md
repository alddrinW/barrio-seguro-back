# ADM-INT · Red interbarrial
Responsable: Juan Campana.

`Module.jsx` es el índice de desarrollo: muestra la descripción del módulo y el visor de pantallas (`ScreenViewer`). Cada pantalla y cada modal se abre con `?pantalla=<id>` y se puede ver en los estados con datos, cargando, vacío y error (`&estado=`). Todo usa datos ficticios; no hay conexión al backend ni CSS propio (el estilo está en utilidades de Tailwind y en `ui.js`).

## Pantallas
- 41 Barrios vinculados, 41A detalle, 41B solicitud pendiente, 41C confirmar cancelación
- 42 Solicitar vinculación, 42A confirmar solicitud
- 43 Revisar vinculación, 43A confirmar aprobación, 43B confirmar rechazo
- 44 Compartir alerta, 44A confirmar envío
- 45 Mensajes entre presidencias, 45A chat de solo lectura
- 46 Estadísticas interbarriales
- EST Notificaciones y errores

## Estructura
`pages/` pantallas · `components/` piezas de la pantalla · `modals/` modales y confirmaciones · `data/` datos ficticios y lógica pura (con pruebas en `web/tests/`) · `ui.js` clases repetidas.

Documentación del cambio: [../../../docs/cambios/adm-int/00-adm-int.md](../../../docs/cambios/adm-int/00-adm-int.md).
