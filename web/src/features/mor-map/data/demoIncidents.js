// Datos de demostración de MOR-MAP 02B. Sin coordenadas ni personas reales.
export const demoIncidents = [
  { id: 'vialidad', name: 'Reporte de vialidad', category: 'Vialidad', urgency: 'Importante', status: 'En revisión', icon: 'route', x: 17, y: 17 },
  { id: 'riesgo', name: 'Riesgo en espacio público', category: 'Seguridad', urgency: 'Crítica', status: 'En revisión', icon: 'shield', x: 45, y: 36 },
  { id: 'luminaria', name: 'Luminaria apagada', category: 'Servicios', urgency: 'Baja', status: 'En revisión', icon: 'lightbulb-off', x: 80, y: 18 },
  { id: 'ruido', name: 'Ruido en espacio común', category: 'Convivencia', urgency: 'Importante', status: 'En revisión', icon: 'message-square', x: 57, y: 70 },
  { id: 'auxilio', name: 'Solicitud de auxilio', category: 'Emergencias', urgency: 'Crítica', status: 'En revisión', icon: 'siren', x: 22, y: 80 },
  { id: 'sin-clasificar', name: 'Situación por clasificar', category: 'Otros', urgency: 'Baja', status: 'En revisión', icon: 'circle', x: 82, y: 53 },
];

export const urgencyTone = {
  'Crítica': 'critical',
  'Importante': 'important',
  'Baja': 'low',
};

function normalize(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function searchIncidents(query, incidents = demoIncidents) {
  const term = normalize(query);
  return incidents.filter((item) =>
    normalize(`${item.name} ${item.category} ${item.urgency} ${item.status}`).includes(term)
  );
}
