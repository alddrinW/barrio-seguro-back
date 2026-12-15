// Datos ficticios de ADM-INT 44-45. Todo el contenido es texto plano (nunca HTML).
// Mensajería real fuera de alcance: no hay indicadores de leído ni de entregado.

export const conversations = [
  { id: 'cv-01', linkId: 'lk-01', neighborhoodName: 'Barrio Las Acacias', lastMessage: 'Gracias por compartir el aviso.', lastTime: '09:42', readOnly: false },
  { id: 'cv-02', linkId: 'lk-02', neighborhoodName: 'Barrio El Rosal', lastMessage: '¿Coordinamos una reunión esta semana?', lastTime: 'Ayer', readOnly: false },
  { id: 'cv-03', linkId: 'lk-05', neighborhoodName: 'Barrio La Colina', lastMessage: 'Vínculo finalizado.', lastTime: '20/05', readOnly: true, readOnlyReason: 'El vínculo con este barrio fue cancelado, por eso ya no se pueden enviar mensajes.' },
];

export const messagesByConversation = {
  'cv-01': [
    { id: 'm1', author: 'them', text: 'Buenos días. Vimos movimiento extraño cerca de la avenida, ¿ustedes también?', time: '09:30' },
    { id: 'm2', author: 'me', text: 'Sí, ya compartimos un aviso con los vecinos. Les avisamos si hay novedades.', time: '09:38' },
    { id: 'm3', author: 'them', text: 'Gracias por compartir el aviso.', time: '09:42' },
  ],
  'cv-02': [
    { id: 'm4', author: 'me', text: 'Hola, queremos proponerles una reunión de coordinación.', time: 'Ayer 16:10' },
    { id: 'm5', author: 'them', text: '¿Coordinamos una reunión esta semana?', time: 'Ayer 17:02' },
  ],
  'cv-03': [
    { id: 'm6', author: 'them', text: 'Vínculo finalizado.', time: '20/05 11:00' },
  ],
};

export const MAX_MESSAGE_LENGTH = 500;

export function validateMessage(text) {
  const trimmed = (text ?? '').trim();
  if (!trimmed) return { ok: false, error: 'Escribe un mensaje antes de enviar.' };
  if (trimmed.length > MAX_MESSAGE_LENGTH) return { ok: false, error: `El mensaje no puede pasar de ${MAX_MESSAGE_LENGTH} caracteres.` };
  return { ok: true, text: trimmed };
}

export function filterConversations(list, query) {
  const term = (query ?? '').trim().toLowerCase();
  if (!term) return list;
  return list.filter((item) => item.neighborhoodName.toLowerCase().includes(term));
}

export const ALERT_TEMPLATES = [
  { value: 'movimiento', label: 'Movimiento sospechoso en la zona límite' },
  { value: 'corte', label: 'Corte de servicio que afecta a ambos barrios' },
  { value: 'evento', label: 'Evento comunitario compartido' },
];

export function validateBroadcast({ neighborhoodIds = [], alert = '', note = '' }) {
  const errors = {};
  if (neighborhoodIds.length === 0) errors.neighborhoodIds = 'Elige al menos un barrio.';
  if (!alert) errors.alert = 'Elige el tipo de alerta.';
  if (note.length > 200) errors.note = 'La nota no puede pasar de 200 caracteres.';
  return errors;
}
