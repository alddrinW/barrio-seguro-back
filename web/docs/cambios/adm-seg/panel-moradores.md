# ADM-SEG · Resumen y validación de moradores

## 1. Información general
- Responsable: Víctor Montaño
- Fecha: 2026-12-15
- Módulo: ADM-SEG
- Rama: feature/web-adm-seg-panel-moradores
- Estado: Implementado con datos ficticios

## 2. Objetivo
Implementar visualmente el resumen de la directiva y el flujo de validación y revisión de pertenencia de moradores dentro del layout administrativo.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 01 | Resumen de la directiva | Implementado |
| 04 | Validación de moradores | Implementado |
| 05 | Revisar pertenencia | Implementado |

## 4. Cambios realizados

### Agregado
- Tarjetas de indicadores del resumen administrativo.
- Listado de prioridades y validaciones recientes.
- Búsqueda y filtros visuales de solicitudes de moradores.
- Tabla de solicitudes pendientes y en revisión.
- Vista de revisión de pertenencia con documentos ficticios.
- Modal visual de confirmación o rechazo.

### Modificado
- El área dinámica del layout administrativo ahora muestra las interfaces de ADM-SEG para los recursos `resumen` y `moradores`.
- El índice ADM-SEG incluye enlaces directos a las tres pantallas implementadas.

### Eliminado
- Elemento: No aplica.
- Motivo: No aplica.
- Alternativa utilizada: No aplica.

## 5. Archivos afectados
| Ruta del archivo | Acción | Descripción |
|---|---|---|
| web/src/features/adm-seg/pages/DirectivaSummaryPage.jsx | Creado | Pantalla ADM-SEG 01 |
| web/src/features/adm-seg/pages/ResidentValidationPage.jsx | Creado | Pantalla ADM-SEG 04 |
| web/src/features/adm-seg/pages/ReviewResidencePage.jsx | Creado | Pantalla ADM-SEG 05 |
| web/src/features/adm-seg/data/mockDirectiva.js | Creado | Datos ficticios |
| web/src/features/adm-seg/Module.jsx | Modificado | Enlaces a pantallas implementadas |
| web/src/app/layouts/AdminLayoutPreview.jsx | Modificado | Integración de pantallas en la vista administrativa |
| web/docs/cambios/adm-seg/panel-moradores.md | Creado | Documentación de la feature |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Pantalla 05 dentro del flujo de administración | Se implementó como variante bajo la sección Moradores mediante el parámetro `solicitud` | Permite conservar la navegación existente sin modificar rutas compartidas ni el catálogo |
| Contenido administrativo pendiente | Se reemplazó con resúmenes y tablas visuales ficticias | Entrega una navegación completa y comprobable |

## 7. Componentes

### Creados
- DirectivaSummaryPage
- ResidentValidationPage
- ReviewResidencePage
- Datos mockDirectiva

### Reutilizados
- AdminLayout
- Card
- Status
- buttonStyles
- Navegación administrativa

## 8. Interacciones visuales
- Navegación: enlaces desde el resumen a moradores y desde el módulo ADM-SEG a las tres vistas.
- Formularios: búsqueda por nombre, cédula o sector y filtros por estado.
- Botones: abrir revisión, volver, confirmar pertenencia y rechazar solicitud.
- Modales: confirmación visual de aprobación o rechazo.
- Estados: pendientes, en revisión, búsquedas sin resultados y decisiones de pertenencia.
- Datos ficticios: indicadores, moradores, solicitudes, sectores y documentos.

## 9. Pruebas realizadas
| Prueba | Resultado |
|---|---|
| npm run lint | Correcto |
| node --test | Correcto: 35 pruebas aprobadas |
| npm run build | Correcto |
| Navegación visual | Pendiente de capturas finales |
| Modales y estados | Implementados visualmente |
| Diseño adaptable | Verificable en escritorio y vista móvil |

## 10. Evidencias
Pendiente adjuntar capturas finales después de la revisión visual.

## 11. Instrucciones para visualizar
- Ruta de desarrollo: http://localhost:5173/dev/adm-seg
- Pantalla:
  - Resumen: http://localhost:5173/dev/preview/admin/directiva/resumen
  - Validaciones: http://localhost:5173/dev/preview/admin/directiva/moradores
  - Revisión: http://localhost:5173/dev/preview/admin/directiva/moradores?solicitud=sol-1048
- Pasos para probar:
  1. Abrir el módulo ADM-SEG desde `/dev`.
  2. Elegir “Abrir resumen”, “Abrir validaciones” o “Abrir revisión”.
  3. Buscar una solicitud y cambiar filtros.
  4. Presionar “Revisar” y probar confirmar o rechazar pertenencia.

## 12. Errores conocidos
- No hay integración real de identidad, domicilios ni documentos.
- Las decisiones no persisten al recargar.

## 13. Pendientes
- Capturas de evidencia.
- Conexión con endpoints oficiales.
- Estados de moderación completos del backend.

## 14. Integración con backend
Pendiente para la siguiente fase.
