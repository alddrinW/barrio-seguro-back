import {
  helpChannels,
  helpTypes,
} from './mockHelpRequests.js';

export {
  emptyHelpDraft,
  helpChannels,
  helpTypes,
} from './mockHelpRequests.js';

export function helpTypeLabel(typeId) {
  return helpTypes.find((item) => item.id === typeId)?.label || '';
}

export function helpChannelLabel(channelId) {
  return helpChannels.find((item) => item.id === channelId)?.label || '';
}

export function validateHelp(draft) {
  const errors = {};

  if (!helpTypeLabel(draft.type)) {
    errors.type = 'Elige un tipo de ayuda.';
  }

  if (!helpChannelLabel(draft.channel)) {
    errors.channel = 'Elige cómo pueden contactarte.';
  }

  if (!draft.consent) {
    errors.consent = 'El permiso es necesario para que alguien lea la solicitud.';
  }

  return errors;
}

export function createHelpRequest(draft) {
  return {
    id: 'AY-049',
    typeLabel: helpTypeLabel(draft.type),
    channelLabel: helpChannelLabel(draft.channel),
    schedule: draft.schedule.trim() || 'Sin horario indicado',
    permission: true,
  };
}
