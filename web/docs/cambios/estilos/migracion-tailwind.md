# Migración de CSS plano a Tailwind CSS v4

## 1. Información general
- Responsable: (completar)
- Fecha: 15/12/2026
- Módulo: infraestructura compartida web (estilos)
- Rama: `develop-web` (cambios sin commitear al redactar este registro)
- Estado: implementado y validado visualmente en entorno local; autorizado por el líder; pendiente de commit e integración.

## 2. Objetivo
Tener un único sistema de estilos (utilidades de Tailwind y tokens en `@theme`) antes de que los otros 11 módulos escriban su interfaz, sin cambiar el aspecto de las pantallas existentes.

## 3. Diseños implementados
Sin diseños nuevos. Se migraron las pantallas ya construidas: catálogo de desarrollo, layouts del morador y de administración, modal de emergencia y MOR-MAP 01, 02A, 02B, 03A, 03B, 04A, 04B, 27A y 27B.

## 4. Cambios realizados
- Agregado: `tailwindcss`, `@tailwindcss/vite` y `tailwind-merge`; plugin de Tailwind en `vite.config.js`; `shared/styles/tailwind.css` (tokens en `@theme` y estilos base); `shared/lib/cn.js`; `shared/components/buttonStyles.js`, `SkipLink.jsx` y `Standalone.jsx`; `features/mor-map/ui.js` (clases compartidas del módulo).
- Modificado: componentes compartidos, `DevLayout`, `Home`, layouts, previews, `EmergencyDialog` y todo MOR-MAP, que ahora llevan utilidades en sus clases. Los puntos de quiebre `max-[Npx]:` conservan los valores del CSS original.
- Eliminado: `tokens.css`, `global.css`, los tres CSS de layouts, los dos CSS de MOR-MAP y los restos de la plantilla de Vite (`src/App.jsx`, `App.css`, `index.css`).
- Renombres de tokens: `--color-text` → `ink`, `--color-bg` → `canvas`, `--color-border` → `line`. Los colores que estaban escritos a mano pasaron a tokens.
- Diferencias mínimas: los tres fondos de `Status` usan los tokens `*-soft` (menos de un tono de diferencia) y los tamaños de texto de Tailwind llevan interlineado 1.5, como el diseño original.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| web/package.json, web/package-lock.json | Modificado | Dependencias de Tailwind |
| web/vite.config.js | Modificado | Plugin `@tailwindcss/vite` |
| web/src/main.jsx | Modificado | Importa `tailwind.css` |
| web/src/shared/styles/tailwind.css | Creado | Tokens `@theme` y estilos base |
| web/src/shared/lib/cn.js | Creado | Unión de clases con `tailwind-merge` |
| web/src/shared/components/ | Modificado / Creado | `Button`, `Card`, `Field`, `Feedback`, `ModuleOverview`; nuevos `buttonStyles.js`, `SkipLink.jsx`, `Standalone.jsx` |
| web/src/app/ | Modificado | `App`, `DevLayout`, `Home`, layouts y previews, `EmergencyDialog` |
| web/src/features/mor-map/ | Modificado / Creado | Páginas, componentes y `Module.jsx`; nuevo `ui.js` |
| web/src/shared/styles/tokens.css, global.css | Eliminado | Sustituidos por `tailwind.css` |
| web/src/app/layouts/*.css, web/src/features/mor-map/styles/*.css | Eliminado | Estilos migrados a utilidades |
| web/src/App.jsx, App.css, index.css | Eliminado | Restos sin uso de la plantilla de Vite |
| web/docs/ARCHITECTURE.md, DESIGN.md, CONTRIBUIR.md, GUIA_LAYOUTS.md, web/README.md | Modificado | Documentación de estilos |

## 6. Cambios respecto a wireframes
Ninguno; el objetivo es conservar el aspecto actual.

## 7. Componentes
Reutilizados: `Button`, `Card`, `Field`, `Feedback`, `ModuleOverview`. Nuevos: `SkipLink`, `Standalone` y la función `buttonStyles()` para dar estilo de botón a `<Link>` y `<a>`.

## 8. Interacciones visuales
Sin cambios de comportamiento: foco visible, hover, estados `aria-*`, modal nativo `<dialog>` y adaptación a pantallas pequeñas.

## 9. Pruebas realizadas
| Prueba | Resultado |
|---|---|
| `npx eslint .` | Sin errores |
| `node --test` | 30/30 correctas; 0 fallos |
| `npm run build` | Exitoso (1.15 s); CSS compilado de unos 27 kB |
| Revisión visual manual de las pantallas migradas | Validada por la persona responsable |

Las pruebas automáticas no cubren estilos; la comparación visual con el aspecto anterior fue manual.

## 10. Evidencias
Pendientes de adjuntar (capturas antes/después en `evidencias/`).

## 11. Visualización
`/dev`, `/dev/preview/resident/inicio`, `/dev/preview/resident/mapa`, `/dev/preview/resident/mapa?vista=incidentes`, `/dev/preview/admin/directiva/resumen` y el modal de EMERGENCIA. Probar también con ancho menor de 1000 y de 760 px.

## 12. Pendientes y limitaciones
Hacer el commit y la integración en `develop-web`; avisar al resto del equipo del cambio de tokens y de la regla de no escribir CSS por módulo. Siguen abiertos los hallazgos de `DESIGN.md`: contraste del borde de campo (`--color-field`) y fuente Inter sin cargar.

## 13. Backend
Sin integración.
