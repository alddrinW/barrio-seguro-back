// Datos ficticios y agregados de ADM-DAT. Sin personas: zonas aproximadas y conteos.

export const PERIODS = [
  { value: '7d', label: 'Últimos 7 días' },
  { value: '30d', label: 'Últimos 30 días' },
  { value: '90d', label: 'Últimos 90 días' },
];

export const CATEGORIES = [
  { value: 'robo', label: 'Robo' },
  { value: 'ruido', label: 'Ruido o disturbios' },
  { value: 'sospechoso', label: 'Persona sospechosa' },
  { value: 'servicios', label: 'Servicios básicos' },
];

const DAYS = { '7d': 7, '30d': 30, '90d': 90 };
const WEIGHTS = { robo: 4, ruido: 3, sospechoso: 2, servicios: 1 };

// Resumen determinista para el periodo y la categoría elegidos ('' = todas).
export function getSummary({ period = '30d', category = '' } = {}) {
  const days = DAYS[period] ?? 30;
  const weight = category ? WEIGHTS[category] ?? 0 : Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
  const total = Math.round((days * weight) / 3);
  const resolved = Math.round(total * 0.78);
  return { total, resolved, pending: total - resolved, resolutionRate: total ? Math.round((resolved / total) * 100) : 0, avgResponseMin: category === 'robo' ? 9 : 14 };
}

export const periodLabels = ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
export const monthlySeries = [
  { name: 'Reportes', values: [18, 22, 19, 27, 24, 31] },
  { name: 'Atendidos', values: [15, 19, 17, 22, 20, 25] },
];

export function categoryBreakdown(period = '30d') {
  return CATEGORIES.map((category) => ({ label: category.label, value: getSummary({ period, category: category.value }).total }));
}

// Zonas críticas aproximadas (nunca una dirección exacta).
export const hotspots = [
  { id: 'z1', zone: 'Zona norte (aprox.)', incidents: 14, level: 'alta' },
  { id: 'z2', zone: 'Cercanías del mercado (aprox.)', incidents: 9, level: 'media' },
  { id: 'z3', zone: 'Zona de la cancha (aprox.)', incidents: 6, level: 'media' },
  { id: 'z4', zone: 'Entrada sur (aprox.)', incidents: 3, level: 'baja' },
];

export function chartSummary(labels, values, noun) {
  const max = Math.max(...values);
  return `${noun}: el mes con más registros fue ${labels[values.indexOf(max)]} (${max}). Total del periodo: ${values.reduce((a, b) => a + b, 0)}.`;
}

// --- Exportación CSV (simulada) ---

export const EXPORT_COLUMNS = [
  { value: 'periodo', label: 'Periodo' },
  { value: 'categoria', label: 'Categoría' },
  { value: 'total', label: 'Total de reportes' },
  { value: 'atendidos', label: 'Atendidos' },
];

export const EXPORT_FORMATS = [
  { value: 'csv', label: 'CSV (disponible)', disabled: false },
  { value: 'pdf', label: 'PDF (no disponible en esta etapa)', disabled: true },
  { value: 'xlsx', label: 'Excel (no disponible en esta etapa)', disabled: true },
];

// Evita la inyección de fórmulas en hojas de cálculo y escapa comillas, comas y saltos de línea.
export function escapeCsvCell(value) {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  if (/[",\n\r]/.test(text)) text = `"${text.replaceAll('"', '""')}"`;
  return text;
}

export function buildCsvPreview({ period, columns }, limit = 5) {
  const header = columns.map((key) => escapeCsvCell(EXPORT_COLUMNS.find((column) => column.value === key)?.label ?? key)).join(',');
  const periodLabel = PERIODS.find((item) => item.value === period)?.label ?? period;
  const rows = CATEGORIES.slice(0, limit).map((category) => {
    const summary = getSummary({ period, category: category.value });
    const values = { periodo: periodLabel, categoria: category.label, total: summary.total, atendidos: summary.resolved };
    return columns.map((key) => escapeCsvCell(values[key])).join(',');
  });
  return [header, ...rows].join('\n');
}

export function validateExport({ period, columns, format }) {
  const errors = {};
  if (!PERIODS.some((item) => item.value === period)) errors.period = 'Elige el periodo.';
  if (!columns || columns.length === 0) errors.columns = 'Elige al menos una columna.';
  const chosen = EXPORT_FORMATS.find((item) => item.value === format);
  if (!chosen) errors.format = 'Elige el formato.';
  else if (chosen.disabled) errors.format = 'Ese formato aún no está disponible. Usa CSV.';
  return errors;
}

// --- Resumen de Superadmin (23) ---

export const sectorOverview = [
  { id: 's1', name: 'Jipiro Norte', families: 74, incidents: 21, status: 'activo' },
  { id: 's2', name: 'Jipiro Centro', families: 118, incidents: 34, status: 'activo' },
  { id: 's3', name: 'Jipiro Sur', families: 97, incidents: 12, status: 'activo' },
  { id: 's4', name: 'Las Palmas', families: 80, incidents: 8, status: 'pendiente' },
  { id: 's5', name: 'El Mirador', families: 21, incidents: 2, status: 'inactivo' },
];

export function globalTotals(list) {
  return {
    sectors: list.length,
    active: list.filter((sector) => sector.status === 'activo').length,
    families: list.reduce((sum, sector) => sum + sector.families, 0),
    incidents: list.reduce((sum, sector) => sum + sector.incidents, 0),
  };
}

// --- Centro operativo policial (24) ---

export const cases = [
  { id: 'c1', docket: 'EXP-2026-0101', category: 'robo', urgency: 'critica', status: 'abierto', zone: 'Zona norte (aprox.)', reportedAt: '15/12/2026 08:42', responded: false },
  { id: 'c2', docket: 'EXP-2026-0102', category: 'sospechoso', urgency: 'alta', status: 'abierto', zone: 'Cercanías del mercado (aprox.)', reportedAt: '15/12/2026 08:10', responded: false },
  { id: 'c3', docket: 'EXP-2026-0103', category: 'ruido', urgency: 'media', status: 'en_proceso', zone: 'Zona de la cancha (aprox.)', reportedAt: '14/12/2026 22:30', responded: true },
  { id: 'c4', docket: 'EXP-2026-0104', category: 'robo', urgency: 'alta', status: 'en_proceso', zone: 'Entrada sur (aprox.)', reportedAt: '14/12/2026 19:05', responded: true },
  { id: 'c5', docket: 'EXP-2026-0105', category: 'servicios', urgency: 'baja', status: 'resuelto', zone: 'Zona norte (aprox.)', reportedAt: '13/12/2026 11:20', responded: true },
  { id: 'c6', docket: 'EXP-2026-0106', category: 'sospechoso', urgency: 'media', status: 'cerrado', zone: 'Zona de la cancha (aprox.)', reportedAt: '12/12/2026 17:45', responded: true },
];

export const categoryLabel = (value) => CATEGORIES.find((item) => item.value === value)?.label ?? 'Otro';

export function filterCases(list, { urgencies = [], status = '' } = {}) {
  return list.filter((item) => (urgencies.length === 0 || urgencies.includes(item.urgency)) && (!status || item.status === status));
}

export function caseCounts(list) {
  return {
    total: list.length,
    open: list.filter((item) => item.status === 'abierto').length,
    inProgress: list.filter((item) => item.status === 'en_proceso').length,
    critical: list.filter((item) => item.urgency === 'critica' || item.urgency === 'alta').length,
  };
}

// Solo se puede responder un caso abierto o en proceso que no se haya respondido.
// El backend devuelve 409 si ya se respondió: aquí se simula con `conflict`.
export function respondToCase(item) {
  if (item.responded) return { ok: false, conflict: true, message: 'Este caso ya fue respondido. Actualiza la lista para ver su estado.' };
  if (item.status !== 'abierto' && item.status !== 'en_proceso') return { ok: false, conflict: false, message: 'Este caso ya no admite respuesta.' };
  return { ok: true, case: { ...item, responded: true, status: 'en_proceso' } };
}

export function validateResponse({ note = '' }) {
  const errors = {};
  if (note.trim().length < 5) errors.note = 'Escribe una nota de respuesta (mínimo 5 caracteres).';
  if (note.length > 300) errors.note = 'La nota no puede pasar de 300 caracteres.';
  return errors;
}

// Rango de fechas opcional (AAAA-MM-DD). Vacío = se usa el periodo.
export function validateDateRange({ from = '', to = '' }) {
  const errors = {};
  if (from && to && to < from) errors.to = 'La fecha final no puede ser anterior a la inicial.';
  return errors;
}
