# MOR-MAP 04B — Ficha de incidente

## Información general
Responsable: Mateo Merchán. Rama: `feature/web-mor-map`. Fecha: 15 de diciembre de 2026. Estado: implementación propuesta, pendiente de validación local.

## Objetivo
Urgencia, estado, sector aproximado y aviso de privacidad. Ver detalle amplía únicamente información pública ficticia en el mismo panel; no dirige a Mis avisos porque no se presupone que el incidente pertenezca al usuario.

## Cambios realizados
- Agregado: `components/MapDetailPanel.jsx`, `data/mapDetails.js` dentro de `web/src/features/mor-map/`; `web/tests/mor-map-details.test.js`.
- Modificado: `pages/ResidentMapPage.jsx`, `data/mapFilters.js`, `styles/resident-map.css` del mismo módulo.
- Eliminado: texto temporal de ficha pendiente y selección sin detalle. No se eliminan archivos ni referencias del inventario.

## Interacciones
Seleccionar un marcador o resultado abre la ficha lateral, conservando mapa, filtros, búsqueda y zoom. Cerrar con X o Escape devuelve a la lista; la selección de otro marcador actualiza la ficha. Al cambiar de vista, búsqueda o filtros se reinicia la selección según el comportamiento anterior. El panel de filtros tiene prioridad cuando está abierto.

## Decisiones y limitaciones
Datos ficticios; sin GPS, API, direcciones privadas, identidad del reportante ni medios privados. Verificación simulada no implica certificación real. Se conserva el layout y el modal de emergencia. Las pruebas de datos no sustituyen la validación visual ni de accesibilidad.

## Validación
Seis pruebas nuevas compartidas para ambas fichas: registros, metadatos, privacidad del modelo, identificadores y enlace de aviso. Ejecutar ESLint, `node --test` y build desde `web/`. Añadir captura real de la ficha después de validar.

## Referencia
Wireframe final 04B, panel lateral del mapa.
