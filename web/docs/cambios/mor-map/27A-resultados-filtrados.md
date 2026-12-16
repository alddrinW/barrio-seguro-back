# MOR-MAP 27A — Resultados filtrados

## Información general
Responsable: Mateo Merchán. Fecha: 15 de diciembre de 2026. Rama: `feature/web-mor-map`. Estado: implementación propuesta, pendiente de validación en el navegador del responsable.

## Objetivo
Lista, contador y marcadores derivados del mismo conjunto filtrado; contador de filtros y chips eliminables.

## Cambios realizados
- Agregado: `web/src/features/mor-map/components/MapFiltersPanel.jsx` y `data/mapFilters.js` (relativo al módulo), y `web/tests/mor-map-filters.test.js`.
- Modificado: `web/src/features/mor-map/pages/ResidentMapPage.jsx` y `styles/resident-map.css` (relativo al módulo).
- Eliminado: botón Filtros deshabilitado y mensaje provisional de filtros pendientes; se reemplaza el estado vacío básico. Sin eliminar archivos ni referencias del inventario.

## Diseño e interacciones
Se reutiliza un panel lateral para 03A/03B, respetando los wireframes. No se añade una ruta independiente por combinación. 27A/27B son estados de la misma página. Aplicar confirma el borrador; cerrar o Escape lo descarta; limpiar dentro del panel requiere aplicar. Quitar un chip actualiza de inmediato; limpiar desde resultados restablece los filtros (el estado vacío limpia también búsqueda). Búsqueda y filtros se combinan; las categorías múltiples usan OR, los distintos campos AND. Cambiar de pestaña reinicia los estados. No se altera el zoom ni el mapa compartido al filtrar.

## Decisiones y limitaciones
Los seis lugares y seis incidentes existentes se conservan. Sectores, verificación y antigüedad son metadatos ficticios. Todos los incidentes originales tienen estado En revisión; Recibido permite comprobar un estado vacío. La fecha se calcula mediante antigüedad simulada, no reloj ni API. La opción Validado es solo demostrativa, no una certificación real. No se utilizan GPS, datos personales, dependencias nuevas ni backend. Las fichas completas quedan pendientes.

## Validación
Ocho pruebas unitarias nuevas de filtros, conteo y combinaciones; ejecutar `node --test` desde `web/`. Pruebas de render, teclado y compilación integral pendientes en el equipo del responsable. Añadir captura real después de verificar la interfaz.

## Visualización
`/dev/preview/resident/mapa` o `?vista=incidentes`, botón Filtros. Para 27A seleccionar Punto seguro y Área verde; para 27B seleccionar Vialidad, En revisión y Jipiro Alto.

## Seguimiento
El responsable informó que todo está bien tras incorporar esta etapa. No se recibió la salida de las 24 pruebas ni capturas individuales; conservar como pendiente de evidencia objetiva.
