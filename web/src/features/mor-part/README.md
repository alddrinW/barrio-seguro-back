# MOR-PART · Eventos y participación

Responsable: Juan Fuentes. Rama de entrega: `feature/web-mor-part-events` → `develop-web`.

## Alcance y estado

Fase visual con datos ficticios. Sin integración con el backend, sin autenticación efectiva y sin registros reales de asistencia. Implementadas hasta ahora las referencias 16, 16A, 17, 18, 32, 32A, 33 y 23. Las pantallas de Comunidad (41 en adelante) corresponden al módulo COMUNIDAD.

## Referencias

| Código | Referencia | Implementación |
|---|---|---|
| 16 | Eventos comunitarios | `EventsPage.jsx` (calendario) |
| 16A | Lista de eventos | `EventsPage.jsx` (vista lista) |
| 17 | Detalle del evento | `EventDetailPage.jsx` |
| 18 | Notificación de asistencia | Aviso de `EventDetailPage.jsx` |
| 32 | Asistencia confirmada | `AttendanceButton.jsx` |
| 32A | Cancelar asistencia | `CancelAttendanceModal.jsx` |
| 33 | Mi asistencia | `EventsPage.jsx` (filtro Mi asistencia) |
| 23 | Comunidad | `\CommunityHomePage.jsx` | 

## Estructura

- `Module.jsx`: índice temporal de desarrollo y accesos de previsualización.
- `pages/`: lista y calendario de eventos, y detalle del evento.
- `components/`: calendario, lista, tarjeta de evento y panel de asistencia.
- `modals/`: cancelación de asistencia.
- `data/`: eventos ficticios y funciones de formato.
- `styles/`: CSS con prefijo `mor-part-`.
- Se reutilizan `ResidentLayout`, `EmergencyDialog`, `Button`, `Card` y la navegación existente; la integración visual se realiza en `ResidentLayoutPreview.jsx`.

## Visualización

Desde `web/`, ejecutar `npm ci` si faltan dependencias y `npm run dev`.

- `/dev/mor-part`: catálogo del módulo.
- `/dev/preview/resident/eventos`: calendario, lista y Mi asistencia.
- `/dev/preview/resident/eventos?evento=taller-uso-responsable`: detalle del evento.
- `/dev/preview/resident/comunidad`: inicio de Comunidad.

## Pruebas

Desde `web/`:

```powershell
npm run lint
node --test
npm run build
```

`tests/mor-part-events.test.js` comprueba los datos y formatos de eventos. No sustituye las comprobaciones de renderizado, teclado y foco.

## Documentación

Consultar [documentación de cambios](../../../docs/cambios/mor-part/).

## Integración futura

Verificar el contrato de API y los permisos antes de implementar rutas finales. La asistencia a eventos requerirá confirmación y cancelación en el servidor. La lista de asistentes no debe mostrarse a otros moradores.