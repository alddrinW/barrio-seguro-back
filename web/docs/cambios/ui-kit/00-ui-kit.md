# UI Kit · Componentes compartidos

## 1. Información general
- Responsable: Juan Campana
- Fecha: 15/12/2026
- Módulo: `shared/` (UI Kit)
- Rama: `develop-web` (commits directos, según [CONTRIBUIR.md](../../CONTRIBUIR.md))
- Estado: implementado y verificado con lint, pruebas y build; pendiente de revisión visual en navegador

## 2. Objetivo
Dar a todos los módulos los mismos componentes de formulario, diálogo, aviso, tabla, indicador y gráfico, escritos con Tailwind y los tokens existentes. No hay CSS nuevo ni dependencias nuevas.

## 3. Componentes implementados
| Grupo | Componentes |
|---|---|
| Formularios | `IconButton`, `Select`, `TextArea`, `Checkbox` (con estado indeterminado), `RadioGroup`, `Switch`, `PasswordField`, `SearchField`, `FieldShell` (envoltorio común) |
| Diálogos y avisos | `Modal` (`<dialog>` nativo), `ConfirmDialog`, `ToastProvider` + `useToast` |
| Datos | `DataTable` (orden, estados cargando, vacío y error), `Pagination` |
| Estado y urgencia | `StatusBadge`, `UrgencyBadge` (catálogo único en `lib/statusCatalog.js`) |
| Presentación | `KpiCard`, `PageHeader`, `Tabs` + `TabPanel`, `Timeline`, `FilterPanel` + `FilterChips` |
| Selección | `Calendar` (sin librería de fechas), `AccessSelector` (provisional) |
| Gráficos | `BarChart`, `LineChart` en SVG propio, con resumen en texto y tabla equivalente |
| Desarrollo | `ScreenViewer` (visor de pantallas de un módulo), catálogo `/dev/ui-kit` |

Lógica pura en `shared/lib/`: `table.js` (paginar, ordenar), `toastQueue.js`, `filters.js`, `calendar.js`, `chartScale.js`, `statusCatalog.js`, `useTableState.js`.

## 4. Cambios realizados
### Agregado
- Todos los componentes y librerías anteriores, y `tests/ui-kit-lib.test.js` (10 pruebas).
- `src/app/UiKitCatalog.jsx` y su ruta `/dev/ui-kit` (solo en desarrollo), con un enlace en `DevLayout`.
### Modificado
- `Feedback.jsx`, solo con cambios que suman: `Status` acepta `icon` y `className`; `Loading` muestra un indicador que se detiene con `motion-reduce`; `Empty` acepta `action`; `ErrorMessage` acepta `onRetry`. Los usos existentes no cambian.
- `PasswordField` se movió de `features/acc/components/` a `shared/components/` (reescrito con Tailwind) y ACC lo importa de ahí.
### Eliminado
- Elemento: `features/acc/components/PasswordField.jsx`.
- Motivo y alternativa: pasó a `shared/components/PasswordField.jsx`, con las mismas props y el mismo botón de mostrar u ocultar.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/shared/components/*` | Creado | Componentes del UI Kit |
| `web/src/shared/components/Feedback.jsx` | Modificado | Props opcionales nuevas |
| `web/src/shared/lib/*` | Creado | Lógica pura |
| `web/src/app/UiKitCatalog.jsx`, `App.jsx`, `DevLayout.jsx` | Creado / Modificado | Catálogo de desarrollo (zona de Mateo: avisar) |
| `web/tests/ui-kit-lib.test.js` | Creado | Pruebas de la lógica pura |

## 6. Cambios respecto a los wireframes
No se pudieron revisar los diseños de Figma de esta entrega. Los componentes siguen DESIGN.md y patrones estándar; la fidelidad visual queda por confirmar.

## 7. Componentes
- Reutilizados: `Button`, `buttonStyles`, `Card`, `Status`, `Loading`, `Empty`, `ErrorMessage`.

## 8. Accesibilidad
- Cada campo enlaza etiqueta, ayuda y error (`aria-describedby`, `aria-invalid`, `role="alert"`).
- `Modal`: foco al título (o a `initialFocusRef`), Esc cierra, el foco vuelve a quien lo abrió. `ConfirmDialog` en tono peligro enfoca Cancelar.
- `Toast`: los errores no se cierran solos; se muestran en la capa superior para quedar sobre los modales.
- `DataTable`: `aria-sort`, región con desplazamiento accesible por teclado. `Calendar`: flechas, RePág y AvPág.
- Los gráficos usan color, forma de marcador y trazo, y traen tabla equivalente.
- Animaciones con `motion-reduce:`. Controles de al menos 44 px.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores | |
| `node --test` | 68 pruebas pasan (todo el repositorio) | 10 son del UI Kit |
| `npm run build` | Correcto | |
| Render de servidor del catálogo | Correcto | No sustituye la prueba en navegador |
| Validación de clases con el sistema de diseño de Tailwind | Sin utilidades desconocidas | |
| Navegación visual, teclado y foco | **Pendiente** | No hubo navegador con acceso al servidor de desarrollo |

## 10. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/ui-kit`
- Pasos: `npm run dev` y abrir la ruta. Probar cada sección con teclado; abrir los modales y los avisos.

## 11. Errores conocidos
- `Modal` no se ha probado con lectores de pantalla reales.
- `AccessSelector` es provisional hasta ver su diseño.

## 12. Pendientes
- Revisión visual y de teclado en el navegador.
- Confirmar con el líder la ruta `/dev/ui-kit` y el diseño de `AccessSelector`, `Calendar` y `Timeline`.
- Migrar ACC por completo a utilidades de Tailwind (hoy conserva `acc.css` con las variables actualizadas).
