export const helpTypes = [
  {
    id: 'apoyo',
    label: 'Apoyo social o acompañamiento',
  },
  {
    id: 'orientacion',
    label: 'Orientación comunitaria',
  },
  {
    id: 'consulta',
    label: 'Consulta no urgente',
  },
];

export const helpChannels = [
  {
    id: 'llamada',
    label: 'Llamada en horario acordado',
  },
  {
    id: 'mensaje',
    label: 'Mensaje a un número de ejemplo',
  },
];

export const emptyHelpDraft = {
  type: 'apoyo',
  channel: '',
  schedule: '',
  consent: false,
};
