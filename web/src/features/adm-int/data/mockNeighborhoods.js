// Datos ficticios de ADM-INT 41-43. Los nombres de barrios y presidentes son inventados.
// Hueco del backend: no hay endpoint para listar vínculos activos (solo solicitar, pendientes, aceptar y rechazar).

export const neighborhoods = [
  { id: 'nb-01', name: 'Barrio Las Acacias', city: 'Loja', president: 'Presidencia Las Acacias' },
  { id: 'nb-02', name: 'Barrio El Rosal', city: 'Loja', president: 'Presidencia El Rosal' },
  { id: 'nb-03', name: 'Barrio San Luis', city: 'Loja', president: 'Presidencia San Luis' },
  { id: 'nb-04', name: 'Barrio Los Pinos', city: 'Loja', president: 'Presidencia Los Pinos' },
  { id: 'nb-05', name: 'Barrio La Colina', city: 'Loja', president: 'Presidencia La Colina' },
  { id: 'nb-06', name: 'Barrio Primavera', city: 'Loja', president: 'Presidencia Primavera' },
];

// status: activo | solicitud_enviada | solicitud_recibida | finalizado
export const links = [
  { id: 'lk-01', neighborhoodId: 'nb-01', status: 'activo', since: '12/09/2026', message: null },
  { id: 'lk-02', neighborhoodId: 'nb-02', status: 'activo', since: '03/10/2026', message: null },
  { id: 'lk-03', neighborhoodId: 'nb-03', status: 'solicitud_recibida', since: null, message: 'Queremos coordinar las alertas de la avenida que nos une.' },
  { id: 'lk-04', neighborhoodId: 'nb-04', status: 'solicitud_enviada', since: null, message: 'Proponemos compartir avisos de seguridad.' },
  { id: 'lk-05', neighborhoodId: 'nb-05', status: 'finalizado', since: '20/05/2026', message: null },
];

export const neighborhoodById = (id) => neighborhoods.find((item) => item.id === id);

export function withNeighborhood(link) {
  return { ...link, neighborhood: neighborhoodById(link.neighborhoodId) };
}

// Pestañas de 41: vinculados / pendientes (enviadas y recibidas).
export function splitLinks(list) {
  return {
    active: list.filter((link) => link.status === 'activo'),
    pending: list.filter((link) => link.status === 'solicitud_enviada' || link.status === 'solicitud_recibida'),
    closed: list.filter((link) => link.status === 'finalizado'),
  };
}

// Barrios a los que todavía se puede pedir un vínculo (sin vínculo ni solicitud abierta).
export function requestableNeighborhoods(allNeighborhoods, allLinks) {
  const taken = new Set(allLinks.filter((link) => link.status !== 'finalizado').map((link) => link.neighborhoodId));
  return allNeighborhoods.filter((item) => !taken.has(item.id));
}

export function validateLinkRequest({ neighborhoodId, message = '' }) {
  const errors = {};
  if (!neighborhoodId) errors.neighborhoodId = 'Elige el barrio al que quieres vincularte.';
  if (message.length > 300) errors.message = 'El mensaje no puede pasar de 300 caracteres.';
  return errors;
}

export function validateRejection({ reason = '' }) {
  const errors = {};
  if (reason.trim().length < 5) errors.reason = 'Cuéntanos el motivo (mínimo 5 caracteres).';
  if (reason.length > 200) errors.reason = 'El motivo no puede pasar de 200 caracteres.';
  return errors;
}
