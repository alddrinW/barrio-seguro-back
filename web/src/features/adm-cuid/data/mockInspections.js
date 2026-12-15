export const inspectionResults = [
  'Sin novedades',
  'Novedad visible desde afuera',
  'No se pudo completar',
];

export const inspectionAreas = [
  'Perímetro exterior',
  'Acceso principal',
  'Entorno de la vivienda',
];

export const emptyInspectionDraft = {
  requestId: 'VG-007',
  at: '27 nov. 2026 · 10:30',
  result: 'Sin novedades',
  area: 'Perímetro exterior',
  found: 'Puertas y ventanas sin señales de alteración',
  next: '27 nov. · Turno noche',
  evidenceChecked: false,
};

export const mockInspections = [
  {
    id: 'IN-007',
    requestId: 'VG-007',
    at: '27 nov. 2026 · 10:30',
    result: 'Sin novedades',
    area: 'Perímetro exterior',
    found: 'Puertas y ventanas sin señales de alteración',
    next: '27 nov. · Turno noche',
    receipt: '27 nov. · 10:40 — Comprobante de ejemplo. Sin fotos.',
  },
];
