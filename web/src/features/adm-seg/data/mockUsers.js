export const users = [
  { id: 'USR-2401', name: 'Ana Torres', email: 'ana.torres@barrioseguro.invalid', cedula: '1104567890', role: 'Directiva', sector: 'Sector 3', status: 'Activo', lastAccess: 'Hoy, 08:42' },
  { id: 'USR-2398', name: 'Carlos Ruiz', email: 'carlos.ruiz@barrioseguro.invalid', cedula: '1106231845', role: 'Presidencia', sector: 'Todos', status: 'Activo', lastAccess: 'Ayer, 18:20' },
  { id: 'USR-2386', name: 'Mariana López', email: 'mariana.lopez@barrioseguro.invalid', cedula: '1105487392', role: 'Morador', sector: 'Sector 4', status: 'Pendiente', lastAccess: 'Nunca' },
  { id: 'USR-2379', name: 'Luis Guerrero', email: 'luis.guerrero@barrioseguro.invalid', cedula: '1109871234', role: 'Morador', sector: 'Sector 5', status: 'Suspendido', lastAccess: '12 dic. 2026' },
];

export const roles = [
  { id: 'ROL-01', name: 'Superadministrador', users: 2, permissions: 28, description: 'Administración técnica y configuración global.' },
  { id: 'ROL-02', name: 'Presidencia', users: 4, permissions: 22, description: 'Gobierno comunitario y validaciones principales.' },
  { id: 'ROL-03', name: 'Directiva', users: 12, permissions: 18, description: 'Gestión operativa de la comunidad y sus servicios.' },
  { id: 'ROL-04', name: 'Morador', users: 1284, permissions: 8, description: 'Acceso ciudadano a información y servicios.' },
];
