export const supportChannels = [
  'Llamada en horario acordado',
  'Mensaje a un número de ejemplo',
];

export const supportScopes = [
  'Solo coordinación del apoyo',
  'Acompañamiento con datos mínimos',
];

export const emptySupportDraft = {
  name: '',
  channel: '',
  need: '',
  place: '',
  proof: '',
  giver: '',
};

export const emptyAuthorizedDraft = {
  person: '',
  scope: 'Solo coordinación del apoyo',
  until: '',
  approved: false,
};

export const mockSupportRecords = [
  {
    id: 'R-014',
    detail: 'Acceso restringido',
    permission: 'valido',
  },
  {
    id: 'R-015',
    detail: 'Acceso sin activar',
    permission: 'pendiente',
  },
];

export const mockAuthorizedContacts = [
  {
    id: 'lucia',
    recordId: 'R-014',
    name: 'Lucía Vega',
    role: 'Coordinación · Gestionar este apoyo',
    status: 'vigente',
  },
  {
    id: 'confianza-a',
    recordId: 'R-014',
    name: 'Contacto de confianza A',
    role: 'Acompañamiento · Ver datos mínimos',
    status: 'vigente',
  },
];

export const authorizedPeople = [
  'Lucía Vega',
  'Contacto de confianza A',
  'Contacto de confianza B',
];
