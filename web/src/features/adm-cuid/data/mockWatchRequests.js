function request(partial) {
  return {
    assignee: '',
    from: '',
    until: '',
    frequency: 'Una inspección por turno',
    priority: 'Normal',
    note: 'Revisa desde afuera. No entres a la vivienda.',
    history: ['Registro de ejemplo. Solo se avisa a las personas autorizadas.'],
    ...partial,
  };
}

export const mockWatchRequests = [
  request({
    id: 'VG-008',
    range: '27–30 nov. 2026',
    detail: 'Sin asignar',
    status: 'pendiente',
    from: '27 nov. 2026 · 18:00',
    until: '30 nov. 2026 · 18:00',
    history: [
      '27 nov. · 08:00 — Registro de solicitud.',
      '27 nov. · 08:15 — Período y alcance revisados. Solo se avisa a las personas autorizadas.',
    ],
  }),
  request({
    id: 'VG-007',
    range: '27–30 nov. 2026',
    detail: 'POL-001 · Visita: 27 nov. 2026',
    status: 'activa',
    assignee: 'POL-001 · Autorizado por el titular',
    from: '27 nov. 2026 · 08:00',
    until: '30 nov. 2026 · 18:00',
  }),
  request({
    id: 'VG-006',
    range: '20–24 nov. 2026',
    detail: 'POL-002 · Fechas en detalle autorizado',
    status: 'activa',
    assignee: 'POL-002 · Autorizado por el titular',
  }),
  request({
    id: 'VG-005',
    range: '18–22 nov. 2026',
    detail: 'POL-001 · Visita de ejemplo',
    status: 'activa',
    assignee: 'POL-001 · Autorizado por el titular',
  }),
  request({
    id: 'VG-004',
    range: '12–16 nov. 2026',
    detail: 'POL-002 · Visita de ejemplo',
    status: 'activa',
    assignee: 'POL-002 · Autorizado por el titular',
  }),
  request({
    id: 'VG-003',
    range: '08–11 nov. 2026',
    detail: 'POL-001 · Visita de ejemplo',
    status: 'activa',
    assignee: 'POL-001 · Autorizado por el titular',
  }),
  request({
    id: 'VG-002',
    range: '02–05 nov. 2026',
    detail: 'POL-002 · Visita de ejemplo',
    status: 'activa',
    assignee: 'POL-002 · Autorizado por el titular',
  }),
  request({
    id: 'VG-001',
    range: '28–31 oct. 2026',
    detail: 'Sin asignar',
    status: 'pendiente',
  }),
  request({
    id: 'VG-000',
    range: '20–24 oct. 2026',
    detail: 'Período de ejemplo cerrado',
    status: 'finalizada',
    assignee: 'POL-001 · Autorizado por el titular',
  }),
];

export const assigneeOptions = [
  'POL-001 · Autorizado por el titular',
  'POL-002 · Autorizado por el titular',
  'Coordinación autorizada',
];

export const frequencyOptions = [
  'Una inspección por turno',
  'Una inspección al día',
  'Solo si hay aviso',
];
