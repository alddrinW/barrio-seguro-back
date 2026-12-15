# ADM-DAT · Datos y operación (10, 10A, 23, 24)

## 1. Información general
- Responsable: Juan Campana
- Fecha: 15/12/2026
- Módulo: `web/src/features/adm-dat`
- Rama: `develop-web`
- Estado: implementado con datos ficticios; pendiente de revisión visual

## 2. Objetivo
Estadísticas del barrio, exportación simulada, resumen global del Superadmin y centro operativo policial.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 10 | Estadísticas | Implementado |
| 10A | Exportar CSV | Implementado, **simulado** |
| 23 | Resumen de Superadmin | Implementado |
| 24 | Centro operativo policial | Implementado (más dos estados: responder caso y caso ya respondido) |

## 4. Cambios realizados
### Agregado
- `pages/` (3), `components/` (4), `modals/` (2: `ExportCsvModal`, `RespondCaseDialog`), `data/mockAnalytics.js`, `ui.js`; `tests/adm-dat-data.test.js` (9 pruebas).
### Modificado
- `Module.jsx` con `ScreenViewer`. `README.md` actualizado.

## 5. Decisiones de privacidad y seguridad
- **La exportación no crea ni descarga archivos.** Muestra una vista previa en texto, con datos agregados. La función `escapeCsvCell` evita la inyección de fórmulas (celdas que empiezan con `=`, `+`, `-` o `@`).
- PDF y Excel aparecen como "no disponibles en esta etapa" (el backend solo entrega CSV real).
- Las zonas críticas son aproximadas. Los casos no muestran datos del denunciante; hay una prueba de eso.
- La respuesta a un caso es solo visual. Responder dos veces el mismo caso muestra el aviso de conflicto (el backend responde 409).
- Los gráficos son SVG propio con resumen en texto y tabla equivalente; sin estilos en línea.

## 6. Cambios respecto a los wireframes
No se revisaron los diseños de Figma.

## 7. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores | |
| `node --test` | 68 pruebas pasan (todo el repositorio) | 9 son de ADM-DAT |
| `npm run build` | Correcto | |
| Render de servidor de las pantallas y modales en los 4 estados | Correcto | |
| Navegación visual, teclado y foco | **Pendiente** | |

## 8. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/adm-dat`. Elegir la pantalla y el estado.

## 9. Pendientes
- Revisión visual contra Figma y en navegador.
- Conectar 10, 23 y 24 al menú de administración (`src/app`, zona de Mateo).
