# ADM-SEG · Gestión de avisos y validaciones

## 1. Información general
- Responsable: Víctor Montaño
- Fecha: 2026-12-15
- Módulo: ADM-SEG
- Rama: feature/web-adm-seg-avisos
- Estado: Implementado con datos ficticios

## 2. Objetivo
Implementar visualmente la gestión de avisos, el detalle de estado, los reportes por validar y las reglas de validación para la directiva y presidencia.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 02 | Gestión de avisos | Implementado |
| 03 | Detalle y estado del aviso | Implementado |
| 33 | Reportes por validar | Implementado |
| 35 | Reglas de validación | Implementado |

## 4. Cambios realizados

### Agregado
- Tabla de avisos con búsqueda y filtros.
- Vista de detalle con estado visual y publicación simulada.
- Panel de reportes por validar con detalle lateral.
- Configuración visual de reglas obligatorias u opcionales.
- Enlaces directos desde el módulo ADM-SEG.

### Modificado
- El layout administrativo incluye la sección Reportes por validar.
- La vista administrativa reconoce las secciones avisos, reportes y reglas.

### Eliminado
- Elemento: No aplica.
- Motivo: No aplica.
- Alternativa utilizada: No aplica.

## 5. Archivos afectados
| Ruta del archivo | Acción | Descripción |
|---|---|---|
| web/src/features/adm-seg/pages/AvisosManagementPage.jsx | Creado | Pantalla ADM-SEG 02 |
| web/src/features/adm-seg/pages/AvisoDetailPage.jsx | Creado | Pantalla ADM-SEG 03 |
| web/src/features/adm-seg/pages/ReportValidationPage.jsx | Creado | Pantalla ADM-SEG 33 |
| web/src/features/adm-seg/pages/ValidationRulesPage.jsx | Creado | Pantalla ADM-SEG 35 |
| web/src/features/adm-seg/data/mockAvisos.js | Creado | Datos ficticios |
| web/src/features/adm-seg/Module.jsx | Modificado | Enlaces a las pantallas |
| web/src/app/layouts/AdminLayoutPreview.jsx | Modificado | Integración de vistas |
| web/src/app/layouts/AdminLayout.jsx | Modificado | Navegación de reportes |
| web/src/app/navigation/adminNavigation.js | Modificado | Ruta Reportes por validar |
| web/docs/cambios/adm-seg/avisos.md | Creado | Documentación de la feature |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Detalle del aviso | Se utiliza navegación por parámetro `aviso` dentro de la sección Avisos | Reutiliza la navegación administrativa existente |
| Reportes por validar | Se agregó como sección visible en directiva | Facilita el acceso a moderación y validación |

## 7. Componentes

### Creados
- AvisosManagementPage
- AvisoDetailPage
- ReportValidationPage
- ValidationRulesPage

### Reutilizados
- AdminLayout
- Card
- Status
- buttonStyles

## 8. Interacciones visuales
- Navegación: enlaces desde módulo ADM-SEG y menú administrativo.
- Formularios: búsqueda de avisos y reportes.
- Botones: nuevo aviso, ver detalle, publicar, validar, guardar reglas.
- Estados: pendientes, publicados, finalizados, por validar y obligatorios.
- Datos ficticios: avisos, sectores, reportes y reglas.

## 9. Pruebas realizadas
| Prueba | Resultado |
|---|---|
| npm run lint | Correcto |
| node --test | Correcto: 35 pruebas aprobadas |
| npm run build | Correcto |
| Navegación visual | Pendiente de capturas finales |
| Modales y estados | Implementados visualmente |
| Diseño adaptable | Verificable en escritorio y móvil |

## 10. Evidencias
Pendiente adjuntar capturas finales después de la revisión visual.

## 11. Instrucciones para visualizar
- Ruta de desarrollo: http://127.0.0.1:5173/dev/adm-seg
- Gestión: http://127.0.0.1:5173/dev/preview/admin/directiva/avisos
- Detalle: http://127.0.0.1:5173/dev/preview/admin/directiva/avisos?aviso=AV-208
- Reportes: http://127.0.0.1:5173/dev/preview/admin/directiva/reportes
- Reglas: http://127.0.0.1:5173/dev/preview/admin/presidencia/reglas

## 12. Errores conocidos
- Las publicaciones, validaciones y reglas no persisten.
- Los documentos y reportes son ejemplos visuales.

## 13. Pendientes
- Capturas de evidencia.
- Integración de backend.

## 14. Integración con backend
Pendiente para la siguiente fase.
