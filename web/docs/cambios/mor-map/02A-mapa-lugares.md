# MOR-MAP 02A — Mapa de lugares

## 1. Información general
- Responsable: Mateo Merchán.
- Fecha: 15 de diciembre de 2026.
- Rama: `feature/web-mor-map`.
- Estado: implementado visualmente; pruebas de interacción manual pendientes de completar.

## 2. Objetivo
Consultar referencias públicas del barrio en un mapa ilustrativo y una lista sincronizada, sin acceder a datos privados.

## 3. Diseño implementado
02A — Mapa de lugares. Se conservan las seis categorías, búsqueda, pestañas, marcadores, panel de resultados y controles de vista.

## 4. Cambios realizados
### Agregado
- Mapa esquemático con seis lugares ficticios y marcadores por categoría.
- Búsqueda por nombre o categoría, insensible a mayúsculas y tildes.
- Selección compartida entre lista y mapa; zoom y restablecimiento sin GPS.
- Tres pruebas unitarias de datos y búsqueda.
### Modificado
- Integración en la vista de morador y acceso desde el catálogo.
### Eliminado
- Contenido provisional de Mapa para la vista Lugares; no se elimina ninguna referencia del inventario.

## 5. Archivos afectados
| Ruta relativa a `web/` | Acción |
|---|---|
| `src/features/mor-map/components/IllustrativeMap.jsx` | Creado |
| `src/features/mor-map/data/demoPlaces.js` | Creado |
| `src/features/mor-map/pages/ResidentMapPage.jsx` | Creado |
| `src/features/mor-map/styles/resident-map.css` | Creado |
| `tests/mor-map-places.test.js` | Creado |
| `src/app/layouts/ResidentLayoutPreview.jsx` | Modificado |
| `src/features/mor-map/Module.jsx` | Modificado |

## 6. Cambios respecto al wireframe
Se mantiene el esquema de mapa y panel lateral con iconos. La cartografía es ilustrativa, no representa coordenadas reales. La ficha completa y los filtros se posponen a sus etapas respectivas. El control de centrar restablece la vista, no obtiene la ubicación del usuario.

## 7. Componentes
Creados: `ResidentMapPage`, `IllustrativeMap`, `PlaceIcon`. Reutilizados: layout del morador, modal de emergencia, navegación compartida y tokens visuales.

## 8. Interacciones
Búsqueda local, selección de marcador o resultado, cambio de pestaña y controles de zoom. La ficha se limita al indicador provisional de selección.

## 9. Validaciones
| Comprobación | Resultado |
|---|---|
| `npm run lint` | Sin errores reportados |
| `node --test` | 13/13; 0 fallos (10 anteriores + 3 de lugares) |
| `npm run build` | Exitosa; 1,99 s |
| Revisión visual | Se observan seis lugares y selección sincronizada del Infocentro |
| Zoom, teclado, desplazamiento y cambio de pestaña | Pendientes de confirmación manual |

Las pruebas automatizadas no cubren el renderizado ni las interacciones del navegador.

## 10. Evidencia
![Mapa de lugares, selección de Infocentro](evidencias/02a-mapa-lugares.webp)

Captura real enviada por el responsable después de corregir la importación de `ResidentMapPage`.

## 11. Visualización
Desde `web/`, ejecutar `npm run dev` y abrir `/dev/preview/resident/mapa`.

## 12. Errores conocidos
`ResidentMapPage is not defined` se resolvió incorporando su importación en `ResidentLayoutPreview.jsx`. Filtros y ficha completa aún pendientes al cerrar 02A.

## 13. Pendientes
Completar 02B, filtros, fichas, estados de resultados y validaciones manuales de accesibilidad.

## 14. Backend
No se utiliza GPS, API, domicilios privados ni información real. La publicación de lugares reales requerirá validación y autorización del backend.
