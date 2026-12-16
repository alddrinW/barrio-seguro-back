# MOR-REP · Avisos y emergencias
Responsable inicial (diseño): Aidan Carpio.

`Module.jsx` es el índice de desarrollo del módulo. Mantiene el acceso al inventario general (`ModuleOverview`) y permite previsualizar las pantallas implementadas en fase 1 con datos ficticios. No realiza llamadas ni registros reales en backend.

## Estructura actual
- `pages/NewReportPage.jsx`: pantalla `10 · Nuevo aviso` (incluye estados y modales `11A`, `11B`, `12` y `13`).
- `components/`: `ReportForm.jsx`, `CategorySelector.jsx`, `UrgencySelector.jsx`, `EvidenceUploader.jsx`.
- `modals/`: `VisibilityModal.jsx`, `ReviewReportModal.jsx`.
- `data/mockReports.js`: catálogos ficticios, validaciones y resumen de envío simulado.
- `styles/mor-rep.css`: estilos propios del módulo apoyados en `tokens.css`.

## Vistas de referencia
- 10 · Nuevo aviso (implementada visualmente con 11A, 11B, 12 y 13)
- 14 · Mis avisos (pendiente)
- 15 · Seguimiento de aviso (pendiente)
- 37 · Alertas recibidas (pendiente)
- 38 · Detalle de emergencia (pendiente)
- 40 · Preferencias de notificaciones (pendiente)

