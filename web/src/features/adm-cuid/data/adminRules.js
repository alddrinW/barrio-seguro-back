export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

export function visibilityLabel(visibility) {
  if (visibility === 'publico') return 'Público';
  if (visibility === 'oculto') return 'Oculto';
  return 'Borrador';
}

export function contactCounts(contacts) {
  return {
    total: contacts.length,
    public: contacts.filter((item) => item.visibility === 'publico').length,
    drafts: contacts.filter((item) => item.visibility === 'borrador').length,
    hidden: contacts.filter((item) => item.visibility === 'oculto').length,
  };
}

export function filterContacts(contacts, filters) {
  const query = filters.query.trim().toLocaleLowerCase('es');

  return contacts.filter((contact) => {
    const nameMatches = !query || contact.name.toLocaleLowerCase('es').includes(query);
    const serviceMatches = !filters.service || filters.service === 'Todos' || contact.service === filters.service;
    const reviewMatches = !filters.review || filters.review === 'Todas' || contact.reviewState === filters.review;
    const visibilityMatches = !filters.visibility || filters.visibility === 'Todas' || visibilityLabel(contact.visibility) === filters.visibility;
    const priorityMatches = !filters.priority || filters.priority === 'Todas' || contact.priority === filters.priority;
    return nameMatches && serviceMatches && reviewMatches && visibilityMatches && priorityMatches;
  });
}

export function pageOf(items, page, size = 5) {
  const safePage = Math.min(page, Math.max(1, Math.ceil(items.length / size) || 1));
  const start = (safePage - 1) * size;

  return {
    page: safePage,
    items: items.slice(start, start + size),
    from: items.length ? start + 1 : 0,
    to: Math.min(start + size, items.length),
    total: items.length,
    pages: Math.max(1, Math.ceil(items.length / size)),
  };
}

export function validateContact(draft) {
  const errors = {};

  if (!draft.name.trim()) errors.name = 'Escribe el nombre oficial de ejemplo.';
  if (!draft.service) errors.service = 'Selecciona un servicio.';
  if (!draft.audience) errors.audience = 'Indica quién podrá verlo.';
  if (!draft.source.trim()) errors.source = 'Añade una fuente oficial de ejemplo.';
  if (!draft.reviewer.trim() || draft.reviewer.trim().toLocaleLowerCase('es') === 'pendiente') {
    errors.reviewer = 'Indica quién revisó esta ficha de ejemplo.';
  }
  if (!draft.reviewDate.trim() || draft.reviewDate.trim().toLocaleLowerCase('es') === 'pendiente') {
    errors.reviewDate = 'Indica la fecha de revisión de ejemplo.';
  }

  return errors;
}

export function watchSummary(requests) {
  return {
    active: requests.filter((item) => item.status === 'activa').length,
    pending: requests.filter((item) => item.status === 'pendiente').length,
    finished: requests.filter((item) => item.status === 'finalizada').length,
    total: requests.length,
  };
}

export function statusLabel(status) {
  if (status === 'activa') return 'Activa';
  if (status === 'finalizada') return 'Finalizada';
  if (status === 'rechazada') return 'Rechazada';
  return 'Pendiente';
}

export function filterWatchRequests(requests, filters) {
  const code = filters.code.trim().toLocaleLowerCase('es');

  return requests.filter((request) => {
    const codeMatches = !code || request.id.toLocaleLowerCase('es').includes(code);
    const statusMatches = !filters.status || filters.status === 'Todos' || statusLabel(request.status) === filters.status;
    const ownerMatches = !filters.owner || filters.owner === 'Coordinación autorizada' || request.assignee.startsWith(filters.owner) || (filters.owner === 'Sin asignar' && !request.assignee);
    return codeMatches && statusMatches && ownerMatches;
  });
}

export function validateAssignment(draft) {
  const errors = {};

  if (!draft.assignee) errors.assignee = 'Elige una persona autorizada de ejemplo.';
  if (!draft.from.trim()) errors.from = 'Indica desde cuándo.';
  if (!draft.until.trim()) errors.until = 'Indica hasta cuándo.';
  if (!draft.frequency) errors.frequency = 'Indica la frecuencia.';
  if (!draft.note.trim()) errors.note = 'Escribe la nota para la visita.';

  return errors;
}

export function validateInspection(draft) {
  const errors = {};

  if (!draft.requestId) errors.requestId = 'Elige la solicitud.';
  if (!draft.at.trim()) errors.at = 'Indica la fecha y la hora.';
  if (!draft.result) errors.result = 'Indica el resultado.';
  if (!draft.area.trim()) errors.area = 'Indica qué revisaste.';
  if (!draft.found.trim()) errors.found = 'Indica qué encontraste.';
  if (!draft.evidenceChecked) errors.evidenceChecked = 'Confirma quién puede ver la visita.';

  return errors;
}

export function validateSupport(draft) {
  const errors = {};

  if (!draft.name.trim()) errors.name = 'Escribe un nombre de ejemplo.';
  if (!draft.channel) errors.channel = 'Elige un medio de contacto seguro.';
  if (!draft.need.trim()) errors.need = 'Describe solo lo necesario.';
  if (!draft.proof.trim()) errors.proof = 'Indica cómo se dio el permiso.';
  if (!draft.giver.trim()) errors.giver = 'Indica quién lo dio.';

  return errors;
}

export function validateAuthorized(draft) {
  const errors = {};

  if (!draft.person) errors.person = 'Selecciona una persona de ejemplo.';
  if (!draft.scope) errors.scope = 'Indica el alcance.';
  if (!draft.until.trim()) errors.until = 'Indica hasta cuándo.';
  if (!draft.approved) errors.approved = 'Hace falta la aprobación de la persona atendida.';

  return errors;
}

export function nextContactId(contacts) {
  const numbers = contacts
    .map((contact) => Number(String(contact.id).replace(/\D/g, '')) || 0)
    .filter((number) => number < 100);
  return `CT-${String(Math.max(0, ...numbers) + 1).padStart(3, '0')}`;
}
