// Datos ficticios de solicitudes de obra. No representan personas, ubicaciones ni apoyos reales.

export const WORK_CATEGORIES = [
  { value: 'iluminacion', label: 'Iluminación pública' },
  { value: 'velocidad', label: 'Reductor de velocidad' },
  { value: 'baches', label: 'Reparación de baches' },
  { value: 'senalizacion', label: 'Señalización vial' },
  { value: 'verde', label: 'Parque o área verde' },
  { value: 'otra', label: 'Otra necesidad' },
];

// Estados del ciclo de una solicitud. `info` se dibuja con el azul de marca.
export const REQUEST_STATUSES = {
  recolectando: { label: 'Recolectando firmas', tone: 'info' },
  meta_alcanzada: { label: 'Meta alcanzada', tone: 'success' },
  documento_generado: { label: 'Documento generado', tone: 'warning' },
  presentado: { label: 'Presentado al Municipio', tone: 'info' },
  atendida: { label: 'Obra atendida', tone: 'success' },
};

export const STATUS_OPTIONS = Object.entries(REQUEST_STATUSES).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

export const MAX_IMAGES = 5;
export const SAMPLE_LOCATION = 'Calle principal · Sector Norte';

// Valores de ejemplo del formulario 46.
export const createSampleValues = {
  title: 'Iluminación en la calle principal de Jipiro',
  category: 'iluminacion',
  description: 'Varias cuadras quedan sin luz al anochecer.',
  location: SAMPLE_LOCATION,
  images: [],
  links: [],
  linkDraft: '',
};

export const mockRequests = [
  {
    id: 'obra-1',
    title: 'Iluminación en la calle principal de Jipiro',
    category: 'Iluminación pública',
    topic: 'iluminación',
    status: 'recolectando',
    supports: { current: 18, goal: 30 },
    mine: false,
    description: 'Varias cuadras de la calle principal quedan sin luz al anochecer. Los vecinos piden luminarias para caminar con más seguridad.',
    location: SAMPLE_LOCATION,
    createdBy: 'Carlos M. · Vecino verificado · 20/11/2026',
    evidences: [
      { id: 'foto-1', label: 'Foto 1', kind: 'image' },
      { id: 'foto-2', label: 'Foto 2', kind: 'image' },
      { id: 'enlace', label: 'Enlace', kind: 'link' },
    ],
  },
  {
    id: 'obra-2',
    title: 'Reductor de velocidad frente a la escuela',
    category: 'Reductor de velocidad',
    topic: 'reductor de velocidad',
    status: 'meta_alcanzada',
    supports: { current: 30, goal: 30 },
    mine: true,
    description: 'Los vehículos pasan rápido frente a la escuela en horas de entrada y salida.',
    location: 'Frente a la escuela · Sector Centro',
    createdBy: 'Ana T. · Vecina verificada · 05/11/2026',
    evidences: [{ id: 'foto-1', label: 'Foto 1', kind: 'image' }],
  },
  {
    id: 'obra-3',
    title: 'Reparación de baches en el sector Norte',
    category: 'Reparación de baches',
    topic: 'reparación de baches',
    status: 'documento_generado',
    supports: { current: 25, goal: 25 },
    mine: true,
    description: 'Varios baches dificultan el paso de vehículos y peatones en la vía principal del sector.',
    location: 'Vía principal · Sector Norte',
    createdBy: 'Ana T. · Vecina verificada · 28/10/2026',
    evidences: [{ id: 'foto-1', label: 'Foto 1', kind: 'image' }],
  },
  {
    id: 'obra-4',
    title: 'Señalización vial en el cruce del parque',
    category: 'Señalización vial',
    topic: 'señalización vial',
    status: 'presentado',
    supports: { current: 30, goal: 30 },
    mine: true,
    description: 'El cruce junto al parque no tiene señales de pare ni paso peatonal.',
    location: 'Cruce del Parque Jipiro',
    createdBy: 'Ana T. · Vecina verificada · 15/10/2026',
    evidences: [{ id: 'enlace', label: 'Enlace', kind: 'link' }],
  },
  {
    id: 'obra-5',
    title: 'Área verde junto a la casa comunal',
    category: 'Parque o área verde',
    topic: 'área verde',
    status: 'atendida',
    supports: { current: 40, goal: 40 },
    mine: true,
    description: 'El terreno junto a la casa comunal se usaba como basural y se pidió convertirlo en área verde.',
    location: 'Junto a la casa comunal',
    createdBy: 'Ana T. · Vecina verificada · 01/09/2026',
    evidences: [{ id: 'foto-1', label: 'Foto 1', kind: 'image' }],
  },
];

export function getRequestById(id, requests = mockRequests) {
  return requests.find((request) => request.id === id) ?? null;
}

// scope: 'all' | 'mine'. status vacío = todos.
export function filterRequests(requests, { scope = 'all', status = '' } = {}) {
  return requests.filter((request) => {
    if (scope === 'mine' && !request.mine) return false;
    if (status && request.status !== status) return false;
    return true;
  });
}

export function supportPercent(request) {
  const { current, goal } = request.supports;
  return goal ? Math.min(100, Math.round((current * 100) / goal)) : 0;
}

export function remainingSupports(request) {
  return Math.max(0, request.supports.goal - request.supports.current);
}

// Solo se apoya mientras se recolectan firmas, antes de la meta y una sola vez.
export function canSupport(request, alreadySupported = false) {
  return request.status === 'recolectando' && !alreadySupported && remainingSupports(request) > 0;
}

// Devuelve una solicitud nueva con un apoyo más (no modifica la original).
export function addSupport(request) {
  return { ...request, supports: { ...request.supports, current: request.supports.current + 1 } };
}

export function isValidLink(value) {
  try {
    const url = new URL(String(value).trim());
    return url.protocol === 'https:' && url.hostname.includes('.');
  } catch {
    return false;
  }
}

// Validación del formulario 46. Devuelve { campo: 'mensaje' }; vacío si todo es válido.
export function validateRequest(values) {
  const errors = {};
  const title = values.title.trim();

  if (!title) errors.title = 'Escribe un título.';
  else if (title.length > 80) errors.title = 'Usa máximo 80 caracteres.';

  if (!values.category) errors.category = 'Selecciona una categoría.';
  if (values.description.trim().length < 20) errors.description = 'Escribe al menos 20 caracteres.';
  if (!values.location.trim()) errors.location = 'Indica la ubicación.';

  return errors;
}
