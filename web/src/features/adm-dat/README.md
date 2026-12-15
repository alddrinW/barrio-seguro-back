# ADM-DAT · Estadísticas y paneles
Responsable: Juan Campana.

`Module.jsx` es el índice de desarrollo: muestra la descripción del módulo y el visor de pantallas (`ScreenViewer`). Cada pantalla y cada modal se abre con `?pantalla=<id>` y se puede ver en los estados con datos, cargando, vacío y error (`&estado=`). Todo usa datos ficticios; no hay conexión al backend ni CSS propio (el estilo está en utilidades de Tailwind y en `ui.js`).

## Pantallas
- 10 Estadísticas, 10A exportar CSV (simulado)
- 23 Resumen de Superadmin
- 24 Centro operativo policial (con responder caso y caso ya respondido)

## Estructura
`pages/` pantallas · `components/` piezas de la pantalla · `modals/` modales y confirmaciones · `data/` datos ficticios y lógica pura (con pruebas en `web/tests/`) · `ui.js` clases repetidas.

Documentación del cambio: [../../../docs/cambios/adm-dat/00-adm-dat.md](../../../docs/cambios/adm-dat/00-adm-dat.md).
