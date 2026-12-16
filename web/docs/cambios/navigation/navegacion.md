# Navegación compartida del morador y administración

## 1. Información general
- Responsable: Mateo Merchán
- Fecha: 15/12/2026
- Módulo: infraestructura compartida web
- Rama: `feature/web-navigation`
- Estado: implementado en entorno local; pendiente de revisión e integración por PR.

## 2. Objetivo
Relacionar menú, sección activa, URL y referencias del inventario sin depender todavía de páginas de otros integrantes.

## 3. Diseños implementados
Nueve destinos del morador: inicio, mapa, avisos, eventos, comunidad, cuidado, contactos, alertas y perfil. Administración: Directiva, Presidencia, Superadmin y Autoridad. Las referencias de resumen son ADM-SEG 01 (Directiva y Presidencia), ADM-DAT 23 (Superadmin) y ADM-DAT 24 (Autoridad). Se incorporan accesos visuales de grupos, votaciones, infraestructura y apoyo reservado.

## 4. Cambios realizados
- Agregado: configuración de rutas, generadores de URL, seis pruebas unitarias de navegación.
- Modificado: previews, rutas de App.jsx, estilos de acciones y menú administrativo.
- Eliminado: selección de sección/rol basada únicamente en estado local; sustituida por parámetros de URL. No se eliminan rutas del catálogo ni referencias de diseño.
- La actualización del responsable de ADM-PART en `catalog.js` fue indicada (Aidan Carpio y Juan Fuentes); confirmar que se aplicó antes del PR.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| web/src/app/navigation/residentNavigation.js | Creado | Secciones del morador |
| web/src/app/navigation/adminNavigation.js | Creado | Secciones por rol |
| web/src/app/layouts/ResidentLayoutPreview.jsx | Modificado | Parámetros y navegación |
| web/src/app/layouts/AdminLayoutPreview.jsx | Modificado | Parámetros de rol y sección |
| web/src/app/layouts/AdminLayout.jsx | Modificado | Accesos administrativos adicionales |
| web/src/app/layouts/resident-layout.css | Modificado | Acciones de preview |
| web/src/app/layouts/admin-layout.css | Modificado | Acciones de preview |
| web/src/app/App.jsx | Modificado | Rutas con parámetros opcionales |
| web/tests/navigation.test.js | Creado | Seis pruebas de configuración |
| web/src/app/catalog.js | Cambio indicado, por confirmar | Responsables ADM-PART |

## 6. Cambios respecto a wireframes
Se usa una vista provisional para cada destino y un selector de roles exclusivo de demostración. Cada estado y detalle final se integrará posteriormente. Los códigos repetidos GR/VOT/INF son referencias de grupos de diseño, no identificadores globales únicos; usar IDs del inventario para distinguir vistas al integrar.

## 7. Componentes
Reutilizados: layouts, Link, Navigate, useNavigate y useParams de React Router. Creadas configuraciones `residentSections` y `adminSections`.

## 8. Interacciones visuales
Cambiar menú actualiza URL y encabezado. Las rutas inválidas se redirigen al resumen/inicio según el código planteado. Enlaces al módulo en desarrollo y al catálogo; selector administrativo de rol ficticio.

## 9. Pruebas realizadas
| Prueba | Resultado comunicado |
|---|---|
| ESLint, después de navegación del morador y administrativa | Sin errores reportados |
| Pruebas base | 4/4 correctas |
| Build de navegación del morador | Exitoso (2.72 s) |
| Build de navegación administrativa | Exitoso (1.92 s) |
| `node --test tests/navigation.test.js` | 6/6 correctas; 0 fallos; 156.9984 ms |
| Suite completa posterior a añadir el nuevo archivo | Pendiente de ejecutar (10 pruebas esperadas) |

Las seis pruebas verifican cantidad de secciones, generación de rutas, cuatro roles, referencias de paneles y diferenciación visual. No prueban el DOM ni la autorización efectiva. Las capturas acreditan Inicio y Resumen de Directiva; recarga, historial, rutas inválidas y variantes restantes requieren registro manual final.

## 10. Evidencias
![Navegación del morador](evidencias/navegacion-morador.webp)

![Navegación administrativa](evidencias/navegacion-directiva.webp)

## 11. Visualización
`/dev/preview/resident/inicio` y `/dev/preview/admin/directiva/resumen`. Probar opciones del menú, recarga, atrás/adelante y rol diferente. Ver [guía de layouts](../../GUIA_LAYOUTS.md).

## 12. Pendientes y limitaciones
Integrar páginas reales en los layouts, verificar referencias exactas de vistas con códigos repetidos, contrastar permisos con backend, revisar duplicación de definición de menús y rutas y verificar que la previsualización no sea accesible en producción. El build emitió archivos de previews; no implica que las rutas estén habilitadas, pero su exclusión del bundle queda pendiente. Confirmar responsables ADM-PART.

## 13. Backend
Sin integración; controles visuales únicamente.
