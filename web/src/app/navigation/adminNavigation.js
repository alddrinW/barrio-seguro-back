
export const ADMIN_PREVIEW_BASE = '/dev/preview/admin';

export const adminRoles = {
  directiva: 'Directiva',
  presidencia: 'Presidencia',
  superadmin: 'Superadmin',
  autoridad: 'Autoridad',
};

const commonSections = {
  resumen: {
    title: 'Resumen',
    module: 'adm-seg',
    code: '01',
  },
  emergencias: {
    title: 'Emergencias',
    module: 'adm-seg',
    code: '36',
  },
  avisos: {
    title: 'Avisos',
    module: 'adm-seg',
    code: '02',
  },
  reportes: {
    title: 'Reportes por validar',
    module: 'adm-seg',
    code: '33',
  },
  moradores: {
    title: 'Moradores',
    module: 'adm-seg',
    code: '04',
  },
  puntos: {
    title: 'Puntos públicos',
    module: 'adm-terr',
    code: '06',
  },
  censo: {
    title: 'Censo familiar',
    module: 'adm-terr',
    code: '11',
  },
  sectores: {
    title: 'Sectores y capacidad',
    module: 'adm-terr',
    code: '13',
  },
  contactos: {
    title: 'Contactos',
    module: 'adm-cuid',
    code: '08',
  },
  eventos: {
    title: 'Eventos',
    module: 'adm-part',
    code: '16',
  },
  vigilancia: {
    title: 'Vigilancia',
    module: 'adm-cuid',
    code: '20',
  },
  moderacion: {
    title: 'Moderación',
    module: 'adm-seg',
    code: '40',
  },
  estadisticas: {
    title: 'Estadísticas',
    module: 'adm-dat',
    code: '10',
  },
  grupos: {
    title: 'Grupos comunitarios',
    module: 'adm-part',
    code: 'GR',
  },
  votaciones: {
    title: 'Votaciones',
    module: 'adm-part',
    code: 'VOT',
  },
  infraestructura: {
    title: 'Infraestructura',
    module: 'adm-part',
    code: 'INF',
  },
  apoyo: {
    title: 'Apoyo reservado',
    module: 'adm-cuid',
    code: '55',
  },
  alertas: {
    title: 'Alertas',
    module: null,
    code: null,
  },
  perfil: {
    title: 'Mi perfil',
    module: 'acc',
    code: '12',
  },
};

export const adminSections = {
  directiva: {
    ...commonSections,
  },

  presidencia: {
    ...commonSections,
    reglas: {
      title: 'Reglas de validación',
      module: 'adm-seg',
      code: '35',
    },
    sanciones: {
      title: 'Sanciones',
      module: 'adm-seg',
      code: '53',
    },
    interbarrial: {
      title: 'Red interbarrial',
      module: 'adm-int',
      code: '41',
    },
  },

  superadmin: {
    resumen: {
      title: 'Resumen',
      module: 'adm-dat',
      code: '23',
    },
    usuarios: {
      title: 'Usuarios',
      module: 'adm-seg',
      code: '14',
    },
    roles: {
      title: 'Roles y permisos',
      module: 'adm-seg',
      code: '15',
    },
    sectores: commonSections.sectores,
    catalogos: {
      title: 'Catálogos',
      module: 'adm-terr',
      code: '31',
    },
    estadisticas: commonSections.estadisticas,
    alertas: commonSections.alertas,
    perfil: commonSections.perfil,
  },

  autoridad: {
    resumen: {
      title: 'Resumen',
      module: 'adm-dat',
      code: '24',
    },
    expedientes: {
      title: 'Expedientes asignados',
      module: 'adm-seg',
      code: '39',
    },
    vigilancia: commonSections.vigilancia,
    inspecciones: {
      title: 'Inspecciones',
      module: 'adm-cuid',
      code: '22',
    },
    contactos: commonSections.contactos,
    alertas: commonSections.alertas,
    perfil: commonSections.perfil,
  },
};

export function getAdminPath(role, section = 'resumen') {
  return `${ADMIN_PREVIEW_BASE}/${role}/${section}`;
}
