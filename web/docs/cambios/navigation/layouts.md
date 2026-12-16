# Layouts compartidos y logotipo

## 1. Información general
- Responsable: Mateo Merchán
- Fecha: 15/12/2026
- Módulo: infraestructura compartida web
- Rama: `feature/web-navigation`
- Estado: implementado en entorno local; pendiente de revisión e integración por PR.

## 2. Objetivo
Unificar menú lateral, encabezado y contenido de los módulos; evitar duplicación y mantener la identidad visual para morador y roles administrativos.

## 3. Diseños implementados
Estructura común basada en MOR-MAP 01 y las referencias administrativas ADM-SEG 01, ADM-INT 41, ADM-DAT 23 y 24. No equivale a implementar las pantallas finales de dichos módulos.

## 4. Cambios realizados
- Agregado: layout del morador, layout administrativo, variantes por rol, vistas de desarrollo, estilos responsivos y recurso de logotipo.
- Modificado: `App.jsx` del directorio `app/` para incorporar las rutas de previsualización.
- Eliminado: escudo provisional de las marcas de ambos layouts; reemplazado por el logotipo entregado por el equipo. No se eliminan archivos de Vite ni pantallas del inventario.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| web/src/app/layouts/ResidentLayout.jsx | Creado | Estructura del morador |
| web/src/app/layouts/ResidentLayoutPreview.jsx | Creado | Vista temporal |
| web/src/app/layouts/resident-layout.css | Creado | Estilos del morador |
| web/src/app/layouts/AdminLayout.jsx | Creado | Estructura administrativa |
| web/src/app/layouts/AdminLayoutPreview.jsx | Creado | Vista temporal por rol |
| web/src/app/layouts/admin-layout.css | Creado | Estilos administrativos |
| web/src/assets/logo-barrio-seguro.webp | Creado | Logotipo compartido |
| web/src/app/App.jsx | Modificado | Rutas de desarrollo |

## 6. Cambios respecto a wireframes
Los menús y encabezados pasan a componentes reutilizables; el área central es dinámica. La barra de emergencia se conserva para el morador. Selector de rol y tarjetas provisionales solo para desarrollo. La marca se comparte como imagen WebP. No se alteran las funcionalidades originales.

## 7. Componentes
Creados: ResidentLayout y AdminLayout; reutilizados: tokens CSS, estilos globales, iconos Lucide y React Router.

## 8. Interacciones visuales
Selección del menú, cambio de rol, alertas y perfil como destinos de demostración. Enlaces al catálogo. Datos ficticios: Ana Torres y Usuario de prueba.

## 9. Pruebas realizadas
- ESLint: sin errores reportados en la ejecución del equipo.
- Pruebas base: 4/4 correctas en esa etapa.
- Build: exitoso, 4.48 s en la ejecución inicial de layouts.
- Evidencias: morador, Directiva y catálogo renderizados. No se dispone aquí de capturas independientes de los otros tres roles.
- Teclado, foco, resoluciones y desplazamiento completo de menús: validación manual final pendiente de registrar.

## 10. Evidencias
![Layout del morador](evidencias/layout-morador.webp)

![Layout administrativo](evidencias/layout-directiva.webp)

![Catálogo conservado](evidencias/catalogo.webp)

## 11. Visualización
`/dev/preview/resident`, `/dev/preview/admin` y `/dev` con Vite en ejecución.

## 12. Errores conocidos y pendientes
Datos del morador fijados temporalmente; integración de contenido final y revisión de menús por rol pendientes. Logo del catálogo aún provisional según captura. No se ha verificado aquí el resultado en todos los tamaños ni la restauración de foco.

## 13. Backend
No conectado. Roles visuales no equivalen a permisos reales.
