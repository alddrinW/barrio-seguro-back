# COMUNIDAD · Participación del morador

Responsable: Juan Fuentes. Rama de entrega: `feature/web-comunidad-participacion` → `develop-web`.

## Alcance y estado

Fase visual con datos ficticios. Sin integración con el backend, sin autenticación efectiva y sin votos, apoyos, solicitudes ni anuncios reales. Implementadas las 15 referencias: 41, 41A, 42, 43, 44, 44A, 44B, 45, 46, 46A, 47, 47A, 47B, SOL y SOL-A.

## Referencias

| Código | Referencia | Implementación |
|---|---|---|
| 41 | Grupos comunitarios | `GroupsPage.jsx` |
| 41A | Detalle de grupo | `GroupDetailModal.jsx` |
| 42 | Anuncios del barrio | `NoticesPage.jsx` |
| 43 | Votaciones disponibles | `PollsPage.jsx` |
| 44 | Emitir voto | `VoteModal.jsx` |
| 44A | Confirmar voto | `ConfirmVoteModal.jsx` |
| 44B | Comprobante de voto | `VoteReceiptModal.jsx` |
| 45 | Resultados de votaciones | `PollResultsPage.jsx` |
| 46 | Crear solicitud de obra | `CreateInfrastructureRequestPage.jsx` |
| 46A | Revisar solicitud | `ReviewRequestModal.jsx` |
| 47 | Detalle y apoyo | `InfrastructureDetailPage.jsx` |
| 47A | Confirmar apoyo | `ConfirmSupportModal.jsx` |
| 47B | Apoyo registrado | Aviso de `InfrastructureDetailPage.jsx` |
| SOL | Mis solicitudes | `MyRequestsPage.jsx` (alcance «Mis solicitudes») |
| SOL-A | Todas las solicitudes | `MyRequestsPage.jsx` (alcance «Todas») |

## Estructura

- `Module.jsx`: índice de desarrollo con el visor de pantallas.
- `screens.js`: pantallas y estados para el visor (`communityScreens`).
- `pages/`: grupos, anuncios, votaciones, resultados y solicitudes de obra.
- `components/`: tarjetas, pestañas, resultados, avance de apoyos, insignias de estado y formulario de solicitud.
- `modals/`: detalle de grupo, flujo de voto, revisión de solicitud y confirmación de apoyo.
- `data/`: grupos, anuncios, votaciones y solicitudes ficticios, con filtros y validaciones.
- `ui.js` y `useStartedState.js`: clases de Tailwind del módulo (sin CSS propio) y apertura diferida de modales.
- Se reutilizan `Card`, `Button`, `Modal`, `ConfirmDialog`, `IconButton`, `SearchField`, `Select`, `Field`, `TextArea`, `Status`, `ScreenViewer` y `useToast`. Las páginas contienen solo su contenido; el layout del morador lo conecta Mateo.

## Visualización

Desde `web/`, ejecutar `npm ci` si faltan dependencias y `npm run dev`.

- `/dev/comunidad`: visor con las pantallas y sus estados (con datos, cargando, vacío y error).

## Pruebas

Desde `web/`:

```powershell
npm run lint
node --test
npm run build
```

`tests/comunidad-participacion.test.js` y `tests/comunidad-solicitudes.test.js` comprueban filtros, resultados, reglas de voto, validaciones y apoyos. No sustituyen las comprobaciones de renderizado, teclado y foco.

## Documentación

Consultar [documentación de cambios](../../../docs/cambios/comunidad/).

## Integración futura

Verificar el contrato de API y los permisos antes de implementar rutas finales. El voto y el apoyo requerirán verificar al vecino y registrar uno solo por consulta o solicitud en el servidor; los resultados deben seguir siendo agregados. Los integrantes de un grupo reservado no deben mostrarse. La ubicación y las evidencias de una solicitud requerirán carga de archivos y revisión de privacidad.
