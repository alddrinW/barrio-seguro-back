
export const RESIDENT_PREVIEW_BASE = '/dev/preview/resident';

export const residentSections = {
  inicio: {
    title: 'Inicio',
    module: 'mor-map',
    code: '01',
  },

  mapa: {
    title: 'Mapa',
    module: 'mor-map',
    code: '02A',
  },

  avisos: {
    title: 'Mis avisos',
    module: 'mor-rep',
    code: '14',
  },

  eventos: {
    title: 'Eventos',
    module: 'mor-part',
    code: '16',
  },

  comunidad: {
    title: 'Comunidad',
    module: 'mor-part',
    code: '23',
  },

  cuidado: {
    title: 'Cuidar mi hogar',
    module: 'mor-cuid',
    code: '19',
  },

  contactos: {
    title: 'Contactos',
    module: 'mor-cuid',
    code: '24',
  },

  alertas: {
    title: 'Alertas',
    module: 'mor-rep',
    code: '37',
  },

  perfil: {
    title: 'Mi perfil',
    module: 'acc',
    code: '12',
  },
};

export function getResidentPath(section) {
  return `${RESIDENT_PREVIEW_BASE}/${section}`;
}
