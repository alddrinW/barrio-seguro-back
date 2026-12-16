# MOR-REP 10 — Nuevo aviso

## 1. Información general
- Responsable: Aidan Carpio
- Fecha: 15 de diciembre de 2026
- Módulo: MOR-REP (Avisos y emergencias)
- Rama: `feature/web-mor-rep-create`
- Estado: Implementado visualmente con datos ficticios (Entrega 1); revisión visual en navegador pendiente.

## 2. Objetivo
Implementar la interfaz visual de creación de avisos comunitarios (`10 · Nuevo aviso`) junto con sus modales y estados asociados (`11A · Visibilidad`, `11B · Archivos`, `12 · Revisar aviso` y `13 · Aviso recibido`), utilizando datos ficticios y validaciones locales sin llamadas al backend.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 10 | Nuevo aviso (`NewReportPage.jsx`) | Implementado visualmente |
| 11A | Visibilidad (`VisibilityModal.jsx`) | Implementado visualmente |
| 11B | Archivos (`EvidenceUploader.jsx`) | Implementado visualmente |
| 12 | Revisar aviso (`ReviewReportModal.jsx`) | Implementado visualmente |
| 13 | Aviso recibido (`ReviewReportModal.jsx` + banner de confirmación) | Implementado visualmente |

## 4. Cambios realizados

### Agregado
- Pantalla `NewReportPage.jsx` con formulario de reporte comunitario en tres secciones (datos básicos, ubicación y descripción, evidencias y visibilidad).
- Selector accesible de categorías (`CategorySelector.jsx`) y niveles de urgencia (`UrgencySelector.jsx`) con aviso preventivo hacia el 911 / botón de emergencia cuando se elige urgencia crítica.
- Componente de carga simulada de evidencias (`EvidenceUploader.jsx`) con vista previa local, validación de formato/tamaño, límite visual de 10 archivos y botón para agregar un archivo ficticio de demostración.
- Modal nativo `<dialog>` para selección de visibilidad (`VisibilityModal.jsx` · 11A) con tres niveles: vecinos verificados y directiva, identidad reservada ante vecinos y solo directiva.
- Modal nativo `<dialog>` para revisión previa (`ReviewReportModal.jsx` · 12) y confirmación simulada con folio ficticio (`AV-2026-XXXX` · 13).
- Catálogos ficticios y funciones puras de validación y formateo en `mockReports.js`.
- Estilos encapsulados en `mor-rep.css` reutilizando variables globales de `tokens.css`.
- Pruebas unitarias en `web/tests/mor-rep-new-report.test.js`.

### Modificado
- `web/src/features/mor-rep/Module.jsx`: se añadió el acceso y vista previa local `?vista=nuevo-aviso` conservando `ModuleOverview`.
- `web/src/features/mor-rep/README.md`: se actualizó con la estructura de carpetas implementada y el estado de las vistas.

### Eliminado
- Elemento: No aplica.
- Motivo: No aplica.
- Alternativa utilizada: No aplica.

## 5. Archivos afectados
| Ruta del archivo | Acción | Descripción |
|---|---|---|
| `web/src/features/mor-rep/data/mockReports.js` | Creado | Catálogos ficticios, validaciones del formulario y evidencias, y generador de resumen simulado |
| `web/src/features/mor-rep/components/CategorySelector.jsx` | Creado | Selector accesible de categoría de aviso |
| `web/src/features/mor-rep/components/UrgencySelector.jsx` | Creado | Selector accesible de urgencia con texto, estado e ícono |
| `web/src/features/mor-rep/components/EvidenceUploader.jsx` | Creado | Carga y vista previa local de archivos (estado 11B) |
| `web/src/features/mor-rep/components/ReportForm.jsx` | Creado | Formulario completo reutilizando `Field` y `Button` compartidos |
| `web/src/features/mor-rep/modals/VisibilityModal.jsx` | Creado | Modal `<dialog>` para configurar visibilidad (11A) |
| `web/src/features/mor-rep/modals/ReviewReportModal.jsx` | Creado | Modal `<dialog>` para revisión (12) y confirmación simulada (13) |
| `web/src/features/mor-rep/pages/NewReportPage.jsx` | Creado | Pantalla `10 · Nuevo aviso` |
| `web/src/features/mor-rep/styles/mor-rep.css` | Creado | Estilos propios del módulo basados en `tokens.css` |
| `web/tests/mor-rep-new-report.test.js` | Creado | 5 pruebas unitarias de validación, límites de archivos y resumen simulado |
| `web/src/features/mor-rep/Module.jsx` | Modificado | Enlace y renderizado local de `NewReportPage` bajo `?vista=nuevo-aviso` |
| `web/src/features/mor-rep/README.md` | Modificado | Documentación actualizada de la estructura del módulo |
| `web/docs/cambios/mor-rep/10-nuevo-aviso.md` | Creado | Documentación de cambios de la Entrega 1 |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Carga de evidencias (11B) | Se añade botón «Agregar archivo ficticio» junto al selector de archivos | Facilita probar la vista previa y revisión sin depender de archivos locales ni servidor |
| Formulario de nuevo aviso (10) | Se añade botón «Rellenar ejemplo» | Permite validar los modales 12 y 13 rápidamente durante la revisión visual |
| Acceso en desarrollo | Vista accesible desde `/dev/mor-rep?vista=nuevo-aviso` sin alterar `ResidentLayoutPreview.jsx` ni `App.jsx` | Respeta la restricción de no modificar rutas compartidas sin coordinación previa |

## 7. Componentes

### Creados
- `NewReportPage`
- `ReportForm`
- `CategorySelector`
- `UrgencySelector`
- `EvidenceUploader`
- `VisibilityModal`
- `ReviewReportModal`

### Reutilizados
- `Button` (`src/shared/components/Button.jsx`)
- `Card` (`src/shared/components/Card.jsx`)
- `Field` (`src/shared/components/Field.jsx`)
- `Status` (`src/shared/components/Feedback.jsx`)
- `ModuleOverview` (`src/shared/components/ModuleOverview.jsx`)
- Variables CSS globales de `src/shared/styles/tokens.css` y clases base de `global.css`
- Íconos de `lucide-react`

## 8. Interacciones visuales
- Navegación: acceso desde `/dev/mor-rep` mediante el botón «Abrir pantalla Nuevo aviso» hacia `/dev/mor-rep?vista=nuevo-aviso` y retorno con «Volver al inventario de MOR-REP».
- Formularios: validación local por campo al pulsar «Revisar aviso» (lleva el foco al primer campo de texto inválido), botón de autocompletado ficticio y botón para limpiar.
- Botones: controles con altura mínima de 48 px (`--control-height`), estados `:hover` y `:focus-visible`.
- Modales: `<dialog>` nativos (`VisibilityModal` y `ReviewReportModal`) con foco inicial en el encabezado, cierre con `Esc` y retorno de foco al disparador en el modal de visibilidad.
- Estados: vacío de evidencias, error por campo/archivo, envío simulado (`Registrando simulación…`) y confirmación final con código ficticio (`AV-2026-XXXX`).
- Datos ficticios: categorías, niveles de urgencia, opciones de visibilidad, archivo de demostración y folio de seguimiento simulado.

## 9. Pruebas realizadas
| Prueba | Resultado |
|---|---|
| npm run lint | Aprobado (0 errores en `eslint .`) |
| node --test | Aprobado (35/35 pruebas aprobadas; incluye 5 pruebas nuevas de `MOR-REP`) |
| npm run build | Aprobado (`vite build` completado en 813 ms) |
| Navegación visual | Pendiente de verificación manual en navegador |
| Modales y estados | Pendiente de verificación manual en navegador (cubiertos a nivel de lógica en pruebas unitarias) |
| Diseño adaptable | Pendiente de verificación manual a 320 px y escritorio |

## 10. Evidencias
Pendiente: adjuntar capturas de `10 · Nuevo aviso`, `11A · Visibilidad`, `11B · Archivos`, `12 · Revisar aviso` y `13 · Aviso recibido` en `web/docs/cambios/mor-rep/evidencias/` tras la revisión en `npm run dev`.

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/mor-rep?vista=nuevo-aviso` (o desde `/dev/mor-rep` pulsando «Abrir pantalla Nuevo aviso»).
- Pantalla: `10 · Nuevo aviso`.
- Pasos para probar:
  1. Ejecutar `npm run dev` dentro de `web/`.
  2. Abrir `/dev/mor-rep` y entrar en «Abrir pantalla Nuevo aviso».
  3. Probar la validación enviando vacío, luego usar «Rellenar ejemplo» o completar manualmente.
  4. Abrir «Cambiar visibilidad» para probar `11A · Visibilidad`.
  5. Adjuntar archivos o usar «Agregar archivo ficticio» para probar `11B · Archivos`.
  6. Pulsar «Revisar aviso» (`12 · Revisar aviso`) y luego «Confirmar y enviar aviso» (`13 · Aviso recibido`).

## 12. Errores conocidos
- Al no modificarse `ResidentLayoutPreview.jsx` en esta entrega por restricción de archivos compartidos, la ruta `/dev/preview/resident/avisos?accion=nuevo` sigue mostrando el marcador de integración pendiente hasta coordinar su conexión.

## 13. Pendientes
- Comprobar visualmente en navegador (teclado, modales y ancho adaptable hasta 320 px) y adjuntar capturas en `evidencias/`.
- Implementar las siguientes pantallas de `MOR-REP`: `14 · Mis avisos`, `15 · Seguimiento de aviso` (con estados `26`, `28`, `29`, `30`, `31`, `31A`, `31B`), `37 · Alertas recibidas`, `38 · Detalle de emergencia` y `40 · Preferencias de notificaciones`.
- Conectar `NewReportPage` en `ResidentLayoutPreview.jsx` previa coordinación.

## 14. Integración con backend
Pendiente para la siguiente fase. En fase 2 se conectará con `GET /incidents/catalog`, `POST /uploads` y `POST /incidents` conforme a `web/docs/CONTRATO_API.md` y `web/docs/MAPA_PANTALLAS.md`.

