# MOR-MAP · Inicio y mapa del morador

Responsable: Mateo Merchán. Rama de entrega: `feature/web-mor-map` → `develop-web`.

## Alcance y estado

Nueve referencias implementadas para la fase visual, según confirmación del responsable. Datos ficticios; sin integración con Backend V2, GPS, cartografía real ni autenticación efectiva. La comprobación final de lint, 30 pruebas y build en el equipo del responsable está pendiente de evidencia.

## Referencias

| Código | Referencia | Implementación |
|---|---|---|
| 01 | Inicio | `ResidentHomePage.jsx` |
| 02A | Lugares | `ResidentMapPage.jsx` (vista predeterminada) |
| 02B | Incidentes | `ResidentMapPage.jsx` (`vista=incidentes`) |
| 03A | Filtros de lugares | `MapFiltersPanel.jsx` |
| 03B | Filtros de incidentes | `MapFiltersPanel.jsx` |
| 04A | Ficha de lugar | `MapDetailPanel.jsx` |
| 04B | Ficha de incidente | `MapDetailPanel.jsx` |
| 27A | Resultados filtrados | Estado de `ResidentMapPage.jsx` |
| 27B | Sin resultados | Estado de `ResidentMapPage.jsx` |

## Estructura

- `Module.jsx`: índice temporal de desarrollo y accesos de previsualización.
- `pages/`: inicio y mapa con dos vistas.
- `components/`: mapa ilustrativo, panel de filtros y panel de detalle reutilizables.
- `data/`: registros ficticios, búsqueda, filtros y modelos de detalle público.
- `styles/`: CSS de inicio y mapa con prefijos propios.
- Se reutilizan `ResidentLayout`, navegación y modal de emergencia existentes; la integración visual se realiza en `ResidentLayoutPreview.jsx`.

## Visualización

Desde `web/`, ejecutar `npm ci` si faltan dependencias y `npm run dev`. Usar el puerto indicado por Vite (habitualmente 5173).

- `/dev/mor-map`: catálogo del módulo.
- `/dev/preview/resident/inicio`: inicio.
- `/dev/preview/resident/mapa`: lugares.
- `/dev/preview/resident/mapa?vista=incidentes`: incidentes.

En el mapa, buscar, abrir filtros, aplicar o cancelar, eliminar filtros individuales y seleccionar un marcador o resultado para abrir su ficha. Cerrar la ficha devuelve a resultados. Cambiar de vista restablece el estado del mapa.

## Pruebas

Desde `web/`:

```powershell
npm run lint
node --test
npm run build
```

Se esperan 30 pruebas: 10 iniciales/de navegación y 20 específicas de MOR-MAP (3 lugares, 3 incidentes, 8 filtros, 6 fichas). Las pruebas de datos no sustituyen comprobaciones de renderizado, teclado, foco, desplazamiento ni permisos.

## Documentación

Consultar [documentación de cambios](../../../docs/cambios/mor-map/) y [cierre visual](../../../docs/cambios/mor-map/00-cierre-visual.md). Conservar las nueve referencias en el inventario.

## Integración futura

Verificar el contrato de API y permisos de Backend V2 antes de implementar rutas finales, publicar información, activar GPS o mostrar cartografía real. Coordinar con MOR-REP el enlace de creación de aviso `accion=nuevo&lugar=<id>`. No mostrar domicilios privados ni identificar reportantes; la verificación simulada no certifica lugares reales. El botón de emergencia continúa en modo demostración y no envía alertas reales.
