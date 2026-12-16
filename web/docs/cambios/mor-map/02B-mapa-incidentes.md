# MOR-MAP 02B — Mapa de incidentes

## Información general
Responsable: Mateo Merchán. Fecha: 15 de diciembre de 2026. Rama: `feature/web-mor-map`. Estado: implementación visual aprobada; interacciones manuales pendientes de confirmación completa.

## Objetivo y diseño
Consultar seis incidentes ficticios en el mapa reutilizado de 02A, con categoría, urgencia y estado. Mantener la navegación y el botón de emergencia compartidos.

## Cambios realizados
- Agregado: `data/demoIncidents.js`, seis registros y tres pruebas en `web/tests/mor-map-incidents.test.js`.
- Modificado: `components/IllustrativeMap.jsx`, `pages/ResidentMapPage.jsx`, `styles/resident-map.css`, `Module.jsx` (acceso desde catálogo), todos dentro de `web/src/features/mor-map/`.
- Eliminado: indicador provisional de Incidentes de 02A, sustituido por su vista. No se elimina ninguna referencia del inventario.

## Interacciones y decisiones
Se reutiliza el mapa, con leyenda y colores por urgencia (también texto), búsqueda por nombre/categoría/urgencia/estado y selección sincronizada. El cambio de pestaña reinicia los estados locales. El conjunto de datos es ficticio y todos los incidentes se encuentran En revisión; no implica incidentes públicos reales. No se añaden dependencias.

## Validaciones
| Prueba | Resultado registrado por el responsable |
|---|---|
| ESLint | Sin errores reportados |
| node --test | 16/16, 0 fallos |
| npm run build | Exitosa, 1,60 s |
| Captura | Se observan seis incidentes, marcadores y leyenda |
| Búsqueda, selección, zoom, cambio de pestaña y teclado | Pruebas de interacción manual aún por confirmar completamente |

## Evidencia
![Mapa de incidentes](evidencias/02b-mapa-incidentes.webp)

## Visualización
`/dev/preview/resident/mapa?vista=incidentes` desde Vite.

## Pendientes y limitaciones
Al cierre de 02B, filtros avanzados y fichas pendientes. No se utiliza GPS ni cartografía real; no se conecta el backend, no se muestran domicilios ni personas. La publicación y anonimización de incidentes reales requerirá validación posterior. Las pruebas unitarias no validan el DOM.
