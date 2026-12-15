const SHORT_MONTHS = [
  'ene.',
  'feb.',
  'mar.',
  'abr.',
  'may.',
  'jun.',
  'jul.',
  'ago.',
  'sep.',
  'oct.',
  'nov.',
  'dic.',
];

const FULL_MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

export const exampleAbsenceDraft = {
  homeName: 'Vivienda principal',
  address: '',
  departure: '2026-12-10',
  returnDate: '2026-12-17',
  trustedPhone: '',
  otherPhone: '',
  notes: '',
  consent: false,
};

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

export function dateParts(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;

  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year
    || date.getMonth() !== month - 1
    || date.getDate() !== day
  ) {
    return null;
  }

  return { year, month, day, date };
}

export function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatInputDate(iso) {
  const parts = dateParts(iso);
  if (!parts) return '';

  const day = String(parts.day).padStart(2, '0');
  const month = String(parts.month).padStart(2, '0');
  return `${day}/${month}/${parts.year}`;
}

export function formatLongDate(iso) {
  const parts = dateParts(iso);
  if (!parts) return '';
  return `${parts.day} ${SHORT_MONTHS[parts.month - 1]} ${parts.year}`;
}

export function formatStayRange(startIso, endIso) {
  const start = dateParts(startIso);
  const end = dateParts(endIso);
  if (!start || !end) return '';

  if (start.year === end.year && start.month === end.month) {
    return `${start.day}–${end.day} ${SHORT_MONTHS[start.month - 1]} ${start.year}`;
  }

  if (start.year === end.year) {
    return `${start.day} ${SHORT_MONTHS[start.month - 1]}–${end.day} ${SHORT_MONTHS[end.month - 1]} ${start.year}`;
  }

  return `${formatLongDate(startIso)} – ${formatLongDate(endIso)}`;
}

export function formatMonthTitle(year, monthIndex) {
  return `${FULL_MONTHS[monthIndex]} ${year}`;
}

export function requestMeta(request) {
  const range = formatStayRange(request.departure, request.returnDate);
  return request.exampleLabel ? `${range} · Ejemplo` : range;
}

export function absenceSummary(draft) {
  const typedAddress = draft.address.trim();
  const address = typedAddress || 'Dirección privada de ejemplo';
  const location = /jipiro/i.test(address)
    ? address
    : `${address} · Sector Jipiro`;

  return `${location}. Salida: ${formatLongDate(draft.departure)}. Regreso: ${formatLongDate(draft.returnDate)}.`;
}

export function trackingSummary(request) {
  const range = formatStayRange(request.departure, request.returnDate);
  const pending = request.status === 'en_revision'
    ? 'Aún no hay vigilancia asignada.'
    : 'Período finalizado en este ejemplo.';

  return `${request.homeName} · ${range} · ${request.address}, sector Jipiro. ${pending}`;
}

export function statusLabel(status) {
  if (status === 'finalizada') return 'Finalizada';
  if (status === 'programada') return 'Programada';
  return 'En revisión';
}

export function statusTone(status) {
  if (status === 'finalizada') return 'info';
  if (status === 'programada') return 'success';
  return 'warning';
}

function digitsOf(value) {
  return String(value || '').replace(/\D/g, '');
}

function phoneError(value, { required }) {
  const digits = digitsOf(value);

  if (!digits) {
    return required
      ? 'Escribe un teléfono de confianza de ejemplo.'
      : '';
  }

  if (digits.length < 9 || digits.length > 10) {
    return 'Usa entre 9 y 10 dígitos. No hace falta un número real.';
  }

  return '';
}

export function validateAbsence(draft) {
  const errors = {};

  if (!draft.homeName?.trim()) {
    errors.homeName = 'Escribe un nombre de ejemplo para la vivienda.';
  }

  if (!draft.address?.trim()) {
    errors.address = 'Escribe una dirección de ejemplo. No se publica en el mapa.';
  }

  if (!dateParts(draft.departure)) {
    errors.departure = 'Elige la fecha de salida.';
  }

  if (!dateParts(draft.returnDate)) {
    errors.returnDate = 'Elige la fecha de regreso.';
  }

  if (
    dateParts(draft.departure)
    && dateParts(draft.returnDate)
    && draft.returnDate < draft.departure
  ) {
    errors.returnDate = 'El regreso no puede ser anterior a la salida.';
  }

  const trustedPhone = phoneError(draft.trustedPhone, { required: true });
  if (trustedPhone) errors.trustedPhone = trustedPhone;

  const otherPhone = phoneError(draft.otherPhone, { required: false });
  if (otherPhone) errors.otherPhone = otherPhone;

  if (/llave|clave|c[oó]digo|password|pin/i.test(draft.notes || '')) {
    errors.notes = 'No incluyas llaves ni códigos.';
  }

  if (!draft.consent) {
    errors.consent = 'Confirma que tienes permiso para registrar esta vivienda.';
  }

  return errors;
}

export function validateTrustedContact(contact) {
  const errors = {};
  const name = contact.name?.trim() || '';

  if (name.length < 3) {
    errors.name = 'Escribe un nombre de ejemplo.';
  }

  const phone = phoneError(contact.phone, { required: true });
  if (phone) errors.phone = phone;

  return errors;
}

export function nextRequestId(requests) {
  const numbers = requests.map((request) => {
    const match = String(request.id).match(/^CV-(\d+)$/);
    return match ? Number(match[1]) : 0;
  });

  const next = Math.max(0, ...numbers) + 1;
  return `CV-${String(next).padStart(3, '0')}`;
}

export function createWatchRequest(draft, options) {
  const people = [
    {
      id: 'titular',
      name: 'Ana Torres',
      role: 'Titular',
      granted: true,
      locked: true,
    },
  ];

  if (options.includeCoordinator) {
    people.push({
      id: 'lucia',
      name: 'Lucía Vega',
      role: 'Coordinadora (ejemplo)',
      granted: true,
      locked: false,
    });
  }

  if (options.extraContact) {
    people.push({
      id: 'extra',
      name: options.extraContact.name.trim(),
      role: 'Contacto de confianza',
      granted: true,
      locked: false,
    });
  }

  return {
    id: options.id,
    homeName: draft.homeName.trim() || 'Vivienda principal',
    address: draft.address.trim() || 'Dirección privada de ejemplo',
    sector: 'Sector Jipiro',
    departure: draft.departure,
    returnDate: draft.returnDate,
    status: 'en_revision',
    exampleLabel: true,
    people,
    visits: [],
    receivedNote: 'Recién registrada en este ejemplo',
    reviewNote: 'Actual · Sin asignación',
    scheduledNote: 'Sin fecha confirmada',
    finishedNote: 'Aún no finaliza',
  };
}

export function timelineFor(request) {
  const finished = request.status === 'finalizada';
  const scheduled = request.status === 'programada' || finished;

  return [
    {
      id: 'received',
      label: 'Solicitud recibida',
      note: request.receivedNote,
      state: 'done',
    },
    {
      id: 'review',
      label: 'En revisión',
      note: request.reviewNote,
      state: finished || request.status === 'programada' ? 'done' : 'current',
    },
    {
      id: 'scheduled',
      label: 'Vigilancia programada',
      note: request.scheduledNote,
      state: finished ? 'done' : scheduled ? 'current' : 'pending',
    },
    {
      id: 'finished',
      label: 'Período finalizado',
      note: request.finishedNote,
      state: finished ? 'current' : 'pending',
    },
  ];
}

export function accessSentence(request) {
  const phrases = request.people
    .filter((person) => person.granted)
    .map((person) => {
      if (person.locked) return `${person.name} es titular`;
      if (person.id === 'lucia') return `${person.name} es coordinadora autorizada`;
      return `${person.name} es contacto de confianza`;
    });

  if (phrases.length === 0) return 'Nadie más tiene permiso en este ejemplo';
  if (phrases.length === 1) return phrases[0];

  return `${phrases.slice(0, -1).join(', ')} y ${phrases.at(-1)}`;
}

export function buildMonthCells(year, monthIndex) {
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const offset = (firstWeekday + 6) % 7;
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const cells = Array.from({ length: offset }, () => null);

  for (let day = 1; day <= days; day += 1) {
    cells.push(toIsoDate(new Date(year, monthIndex, day)));
  }

  return cells;
}
