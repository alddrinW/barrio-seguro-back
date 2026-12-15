# MOR-MAP — Cierre del desarrollo visual

## 1. Información general
- Responsable: Mateo Merchán.
- Fecha: 15/12/2026.
- Rama: `feature/web-mor-map`.
- Estado: 9/9 referencias implementadas según confirmación del responsable; validación técnica final y PR pendientes.

## 2. Objetivo y referencias
Consolidar Inicio y Mapa del morador en la arquitectura React existente, sin modificar el backend. Cada referencia cuenta con su documentación individual:

| Código | Documento |
|---|---|
| 01 | [Inicio](01-inicio.md) |
| 02A | [Mapa de lugares](02A-mapa-lugares.md) |
| 02B | [Mapa de incidentes](02B-mapa-incidentes.md) |
| 03A | [Filtros de lugares](03A-filtros-de-lugares.md) |
| 03B | [Filtros de incidentes](03B-filtros-de-incidentes.md) |
| 04A | [Ficha de lugar](04A-ficha-de-lugar.md) |
| 04B | [Ficha de incidente](04B-ficha-de-incidente.md) |
| 27A | [Resultados filtrados](27A-resultados-filtrados.md) |
| 27B | [Sin resultados](27B-sin-resultados.md) |

## 3. Cambios y archivos afectados

| Ruta desde `web/` | Acción | Descripción |
|---|---|---|
| `src/features/mor-map/pages/ResidentHomePage.jsx` | Nuevo | Cuatro accesos y actividad reciente |
| `src/features/mor-map/pages/ResidentMapPage.jsx` | Nuevo | Dos vistas, búsqueda, filtros, fichas y resultados |
| `src/features/mor-map/components/IllustrativeMap.jsx` | Nuevo | Marcadores y controles visuales |
| `src/features/mor-map/components/MapFiltersPanel.jsx` | Nuevo | Selección y aplicación de filtros |
| `src/features/mor-map/components/MapDetailPanel.jsx` | Nuevo | Detalle público de demostración |
| `src/features/mor-map/data/demoPlaces.js` | Nuevo | Seis lugares de ejemplo y búsqueda |
| `src/features/mor-map/data/demoIncidents.js` | Nuevo | Seis incidentes de ejemplo y búsqueda |
| `src/features/mor-map/data/mapFilters.js` | Nuevo | Metadatos, filtros y conteo |
| `src/features/mor-map/data/mapDetails.js` | Nuevo | Modelos de vista públicos y ruta de aviso |
| `src/features/mor-map/styles/resident-home.css` | Nuevo | Estilos de inicio |
| `src/features/mor-map/styles/resident-map.css` | Nuevo | Estilos del mapa y paneles |
| `src/features/mor-map/Module.jsx` | Modificado | Accesos desde el catálogo |
| `src/features/mor-map/README.md` | Modificado | Guía actualizada |
| `src/app/layouts/ResidentLayoutPreview.jsx` | Modificado | Incorporación de inicio y mapa |
| `tests/mor-map-{places,incidents,filters,details}.test.js` | Nuevos (4) | 20 pruebas específicas |
| `docs/cambios/mor-map/` | Nuevo | Documentación y evidencias de la entrega |

Listado previsto respecto a la base inicial; confirmar con `git status` y el diff real antes de subir. No se prevé eliminar archivos ni referencias. Se sustituyen contenidos provisionales de Inicio y Mapa y se retiran los textos de filtros y fichas pendientes en la interfaz. Se conservan las rutas compartidas y el resto de los módulos.

## 4. Decisiones de diseño e interacciones
- Tres interfaces principales (inicio y dos vistas del mapa) y seis referencias como paneles/estados. No se duplican páginas por cada combinación de filtros.
- Mapa y lista comparten resultados; selección por marcador o lista, zoom visual, búsqueda sin distinguir tildes y filtros combinables.
- Las fichas conservan búsqueda, filtros y zoom al cerrarse; cambio de pestaña reinicia el estado.
- Se reutilizan layout, navegación y emergencia global; acceso a nuevo aviso provisional, sin envío real.
- Los datos de ubicación, urgencia, antigüedad y verificación son simulados. No existe cartografía real ni GPS.

## 5. Validaciones registradas

| Comprobación | Resultado conocido |
|---|---|
| Inicio | 10/10 pruebas, ESLint sin errores reportados, build 1.98 s; ajuste vertical sugerido, sin nueva captura |
| Lugares | 13/13 pruebas, ESLint sin errores reportados, build 1.99 s; captura recibida |
| Incidentes | 16/16 pruebas, ESLint sin errores reportados, build 1.60 s; captura recibida |
| Filtros y estados | Confirmación general del responsable; sin salida de 24 pruebas ni capturas específicas |
| Fichas | Confirmación general del responsable; sin salida de 30 pruebas ni capturas específicas |
| Validación integral final | Pendiente de evidencia en el entorno local |

Las confirmaciones generales no acreditan cada prueba manual individual. No se afirma haber probado API real, permisos, DOM automatizado o accesibilidad completa.

### Registro final (completar después de ejecutar)
- [ ] `npm run lint` sin errores.
- [ ] `node --test`: 30/30, cero fallos (si se agregan pruebas, registrar el total real).
- [ ] `npm run build` exitoso.
- [ ] Inicio accesible por desplazamiento; la barra de emergencia no cubre contenido inaccesible.
- [ ] Ambas vistas, filtros, estado vacío, fichas, teclado y modal de emergencia comprobados.
- [ ] `git diff --check` y revisión del alcance; no hay cambios propios en backend ni módulos ajenos.

## 6. Evidencias disponibles
- [Inicio antes del ajuste](evidencias/inicio-antes-ajuste.webp).
- [Mapa de lugares](evidencias/02a-mapa-lugares.webp).
- [Mapa de incidentes](evidencias/02b-mapa-incidentes.webp).

Pendientes: capturas reales de Inicio después del ajuste, filtros de ambas vistas, resultados, estado vacío y ambas fichas. No utilizar wireframes como si fueran capturas de ejecución. Guardar en `evidencias/` y enlazar en el Markdown individual correspondiente.

## 7. Visualización y pendientes
Desde `web/`, ejecutar `npm run dev` y abrir las rutas indicadas en el README del módulo. Coordinar integración de `accion=nuevo&lugar=<id>` con MOR-REP. La fase de API deberá verificar publicación, privacidad, permisos, GPS y proveedor cartográfico. Sin llamadas ni alertas reales durante esta etapa.

## 8. Entrega
Tras validar, revisar los archivos preparados, crear commit y PR de `feature/web-mor-map` a `develop-web`. No hacer push directo a ramas compartidas ni force push. Registrar el resultado de la revisión y el merge cuando ocurra.
