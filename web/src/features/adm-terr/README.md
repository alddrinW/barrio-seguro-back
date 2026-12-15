# ADM-TERR · Territorio
Responsable: Juan Campana.

`Module.jsx` es el índice de desarrollo: muestra la descripción del módulo y el visor de pantallas (`ScreenViewer`). Cada pantalla y cada modal se abre con `?pantalla=<id>` y se puede ver en los estados con datos, cargando, vacío y error (`&estado=`). Todo usa datos ficticios; no hay conexión al backend ni CSS propio (el estilo está en utilidades de Tailwind y en `ui.js`).

## Pantallas
- 06 Puntos públicos, 06A filtros, 07 editar punto, 07A confirmar desactivación, 07B historial
- 11 Censo familiar, 11A registrar familia (solo visual), 12 ficha familiar, 12A editar residente, 12B confirmar baja
- 13 Sectores y capacidad, 13A confirmar capacidad
- 31 Catálogos administrativos, 31A editar elemento, 31B confirmar desactivación, 31C referencia

## Estructura
`pages/` pantallas · `components/` piezas de la pantalla · `modals/` modales y confirmaciones · `data/` datos ficticios y lógica pura (con pruebas en `web/tests/`) · `ui.js` clases repetidas.

Documentación del cambio: [../../../docs/cambios/adm-terr/00-adm-terr.md](../../../docs/cambios/adm-terr/00-adm-terr.md).
