// Datos ficticios de ADM-PART eventos. No representan eventos, personas ni lugares reales.
import { parseIsoDate } from '../../../../shared/lib/calendar.js';

export const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const MONTHS_SHORT = [
  'ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.',
  'jul.', 'ago.', 'sep.', 'oct.', 'nov.', 'dic.',
];

export const INITIAL_MONTH = { year: 2026, month: 10 }; // Noviembre (0-11)

export const EVENT_TYPES = [
  { value: 'minga', label: 'Minga comunitaria', short: 'Minga' },
  { value: 'asamblea', label: 'Asamblea', short: 'Asamblea' },
  { value: 'taller', label: 'Taller', short: 'Taller' },
  { value: 'cultural', label: 'Actividad cultural', short: 'Cultural' },
];

// Estado del ciclo de vida del evento. `info` se dibuja con el azul de marca.
export const EVENT_STATUSES = {
  programado: { label: 'Programado', tone: 'info' },
  en_curso: { label: 'En curso', tone: 'warning' },
  finalizado: { label: 'Finalizado', tone: 'neutral' },
  cancelado: { label: 'Cancelado', tone: 'danger' },
};

export const STATUS_OPTIONS = Object.entries(EVENT_STATUSES).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

// Estados a los que se puede pasar desde el actual (la cancelación tiene su propio modal).
const STATUS_TRANSITIONS = {
  programado: ['en_curso'],
  en_curso: ['finalizado'],
  finalizado: [],
  cancelado: [],
};

export const MONTH_OPTIONS = [
  { value: '2026-11', label: 'Noviembre 2026' },
  { value: '2026-12', label: 'Diciembre 2026' },
];

export const LOCATIONS = [
  { id: 'parque-jipiro', label: 'Parque Jipiro · Punto verificado', name: 'Parque Jipiro', verified: true },
  { id: 'casa-comunal', label: 'Casa comunal · Punto verificado', name: 'Casa comunal', verified: true },
  { id: 'cancha-norte', label: 'Cancha del sector Norte · Sin verificar', name: 'Cancha del sector Norte', verified: false },
];

export const SECTORS = [
  { value: 'norte', label: 'Norte' },
  { value: 'sur', label: 'Sur' },
  { value: 'centro', label: 'Centro' },
];

export const VISIBILITY_OPTIONS = [
  { value: 'restringida', label: 'Restringida · Moradores de Jipiro' },
  { value: 'publica', label: 'Pública · Todo el barrio' },
];

export const adminEvents = [
  {
    id: 'EV-001',
    title: 'Minga barrial',
    type: 'minga',
    description: 'Jornada de limpieza y mantenimiento del parque.',
    start: '2026-11-28T09:00',
    end: '2026-11-28T12:00',
    place: 'Parque Jipiro',
    sector: 'norte',
    status: 'programado',
    publication: 'publicado',
    capacity: 60,
    enrolled: 32,
    organizer: 'Directiva',
    reminderDate: '27 nov.',
    attendees: [
      { id: 'a1', name: 'Ana Torres', confirmedAt: '14 nov. 2026' },
      { id: 'a2', name: 'Diego Paredes', confirmedAt: '16 nov. 2026' },
      { id: 'a3', name: 'Lucía Herrera', confirmedAt: '19 nov. 2026' },
    ],
    history: [
      { id: 'h1', title: 'Creación de EV-001 · Borrador', time: '12 nov. · 10:00 · Directiva', tone: 'neutral' },
      { id: 'h2', title: 'Publicación confirmada', time: '13 nov. · 09:00 · Directiva', tone: 'success' },
      { id: 'h3', title: 'Descripción actualizada · Notificado', time: '27 nov. · 11:00 · Directiva', tone: 'info' },
    ],
  },
  {
    id: 'EV-002',
    title: 'Asamblea',
    type: 'asamblea',
    description: 'Reunión mensual para revisar los avances del barrio.',
    start: '2026-11-29T18:00',
    end: '2026-11-29T19:30',
    place: 'Casa comunal',
    sector: 'centro',
    status: 'programado',
    publication: 'publicado',
    capacity: 80,
    enrolled: 41,
    organizer: 'Directiva',
    reminderDate: '28 nov.',
    attendees: [],
    history: [],
  },
  {
    id: 'EV-003',
    title: 'Taller preventivo',
    type: 'taller',
    description: 'Taller sobre prevención y uso responsable de los canales de emergencia.',
    start: '2026-11-30T16:00',
    end: '2026-11-30T17:30',
    place: 'Casa comunal',
    sector: 'centro',
    status: 'programado',
    publication: 'publicado',
    capacity: 40,
    enrolled: 18,
    organizer: 'Directiva',
    reminderDate: '29 nov.',
    attendees: [],
    history: [],
  },
  {
    id: 'EV-004',
    title: 'Novena navideña',
    type: 'cultural',
    description: 'Primera noche de la novena con villancicos para las familias del barrio.',
    start: '2026-12-16T19:00',
    end: '2026-12-16T20:00',
    place: 'Parque Jipiro',
    sector: 'norte',
    status: 'programado',
    publication: 'publicado',
    capacity: 100,
    enrolled: 12,
    organizer: 'Comité de fiestas',
    reminderDate: '15 dic.',
    attendees: [],
    history: [],
  },
];

// Valores de ejemplo de los formularios (17, 18 y 29).
export const createSampleValues = {
  title: 'Minga barrial',
  type: 'minga',
  description: 'Limpieza y cuidado de espacios públicos. Llevar guantes y agua.',
  start: '2026-11-28T09:00',
  end: '2026-11-28T12:00',
  place: 'Parque Jipiro',
  locationId: 'parque-jipiro',
  sector: 'norte',
  capacity: '60',
  organizer: 'Directiva barrial',
  visibility: 'restringida',
  reason: '',
};

export const editSampleValues = {
  ...createSampleValues,
  start: '2026-11-28T09:30',
  reason: 'Ajustar la hora de inicio de la actividad.',
};

export const invalidSampleValues = {
  ...createSampleValues,
  title: '',
  type: '',
  description: 'Limpieza.',
  end: '2026-11-28T08:00',
  place: '',
  locationId: 'cancha-norte',
};

export function getAdminEventById(id) {
  return adminEvents.find((event) => event.id === id) ?? null;
}

export function getLocationById(id) {
  return LOCATIONS.find((location) => location.id === id) ?? null;
}

export function getTypeMeta(value) {
  return EVENT_TYPES.find((type) => type.value === value) ?? { value, label: String(value), short: String(value) };
}

export function getNextStatuses(status) {
  return STATUS_TRANSITIONS[status] ?? [];
}

export function formatShortDate(value) {
  const { year, monthIndex, day } = parseIsoDate(value.slice(0, 10));
  return `${day} ${MONTHS_SHORT[monthIndex]} ${year}`;
}

export function formatTime(value) {
  return value.slice(11, 16);
}

// 28 nov. 2026 · 09:00–12:00
export function formatRange(event) {
  return `${formatShortDate(event.start)} · ${formatTime(event.start)}–${formatTime(event.end)}`;
}

export function sortByStart(events) {
  return [...events].sort((a, b) => a.start.localeCompare(b.start));
}

export function filterEvents(events, { query = '', type = '', status = '', month = '' } = {}) {
  const text = query.trim().toLowerCase();
  return sortByStart(
    events.filter((event) => {
      if (text && !`${event.id} ${event.title}`.toLowerCase().includes(text)) return false;
      if (type && event.type !== type) return false;
      if (status && event.status !== status) return false;
      if (month && !event.start.startsWith(month)) return false;
      return true;
    }),
  );
}

export function summarizeEvents(events) {
  const count = (status) => events.filter((event) => event.status === status).length;
  return {
    programado: count('programado'),
    en_curso: count('en_curso'),
    finalizado: count('finalizado'),
    cancelado: count('cancelado'),
  };
}

// Validación del formulario (17, 18 y 29). Devuelve { campo: 'mensaje' }; vacío si todo es válido.
export function validateEvent(values, { mode = 'create', enrolled = 0 } = {}) {
  const errors = {};

  if (values.title.trim().length < 5) errors.title = 'Usa al menos 5 caracteres.';
  if (!values.type) errors.type = 'Selecciona un tipo.';
  if (values.description.trim().length < 20) errors.description = 'Escribe al menos 20 caracteres.';

  if (!values.start) errors.start = 'Indica la fecha de inicio.';
  if (!values.end) errors.end = 'Indica la fecha de fin.';
  else if (values.start && values.end <= values.start) errors.end = 'Fin anterior al inicio.';

  if (!values.place.trim()) errors.place = 'Dirección obligatoria.';

  const location = getLocationById(values.locationId);
  if (!location) errors.locationId = 'Selecciona una ubicación.';
  else if (!location.verified) errors.locationId = 'Elige un punto verificado.';

  if (!values.sector) errors.sector = 'Selecciona un sector.';

  const capacity = Number(values.capacity);
  if (!Number.isInteger(capacity) || capacity < 1) errors.capacity = 'Indica un cupo mayor a 0.';
  else if (mode === 'edit' && capacity < enrolled) errors.capacity = `No puede ser menor a ${enrolled} inscritos.`;

  if (!values.organizer.trim()) errors.organizer = 'Indica el responsable.';
  if (mode === 'edit' && !values.reason.trim()) errors.reason = 'Escribe el motivo del cambio.';

  return errors;
}
