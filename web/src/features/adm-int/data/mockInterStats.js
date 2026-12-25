// Datos ficticios y agregados de ADM-INT 46. Sin datos personales; zonas aproximadas.

export const periodLabels = ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export const interStats = {
  sharedAlerts: [2, 4, 3, 7, 6, 9],
  messages: [12, 18, 15, 30, 28, 41],
  linkedNeighborhoods: 2,
};

export const neighborhoodStats = [
  { id: 'nb-01', name: 'Barrio Las Acacias', alerts: 14, messages: 62, lastActivity: '15/12/2026' },
  { id: 'nb-02', name: 'Barrio El Rosal', alerts: 9, messages: 38, lastActivity: '14/12/2026' },
];

export function totals(values) {
  return values.reduce((sum, value) => sum + value, 0);
}

// Variación entre los dos últimos periodos, en palabras (no solo con color).
export function trendText(values, unit = 'registros') {
  if (values.length < 2) return 'Sin datos para comparar';
  const last = values[values.length - 1];
  const previous = values[values.length - 2];
  if (previous === 0) return last === 0 ? 'Sin cambios' : `Este mes: ${last} ${unit} (el mes anterior no hubo)`;
  const change = Math.round(((last - previous) / previous) * 100);
  if (change === 0) return 'Sin cambios frente al mes anterior';
  return `${change > 0 ? 'Subió' : 'Bajó'} ${Math.abs(change)} % frente al mes anterior`;
}

export function chartSummary(labels, values, noun) {
  const max = Math.max(...values);
  return `${noun}: el mes con más actividad fue ${labels[values.indexOf(max)]} con ${max}. Total del periodo: ${totals(values)}.`;
}
