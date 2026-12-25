// Datos ficticios de ADM-TERR 31 (solo Superadmin).

export const CATALOGS = [
  { id: 'categorias', label: 'Categorías de aviso' },
  { id: 'tipos_punto', label: 'Tipos de punto' },
  { id: 'motivos', label: 'Motivos de baja' },
];

export const catalogItems = {
  categorias: [
    { id: 'c1', name: 'Seguridad', description: 'Avisos sobre hechos de inseguridad.', active: true, usedIn: ['MOR-REP', 'ADM-SEG'] },
    { id: 'c2', name: 'Servicios básicos', description: 'Cortes de agua, luz o recolección.', active: true, usedIn: ['COMUNIDAD'] },
    { id: 'c3', name: 'Evento comunitario', description: 'Reuniones, mingas y fiestas.', active: true, usedIn: ['COMUNIDAD', 'MOR-PART'] },
    { id: 'c4', name: 'Salud', description: 'Campañas y brigadas médicas.', active: false, usedIn: ['COMUNIDAD'] },
  ],
  tipos_punto: [
    { id: 't1', name: 'Área verde', description: 'Parques y plazas.', active: true, usedIn: ['MOR-MAP', 'ADM-TERR'] },
    { id: 't2', name: 'Punto seguro', description: 'Lugares de refugio y ayuda.', active: true, usedIn: ['MOR-MAP', 'ADM-TERR'] },
    { id: 't3', name: 'Negocio', description: 'Comercios del barrio.', active: true, usedIn: ['MOR-MAP'] },
  ],
  motivos: [
    { id: 'm1', name: 'Cambio de domicilio', description: 'La familia se mudó del sector.', active: true, usedIn: ['ADM-TERR'] },
    { id: 'm2', name: 'Registro duplicado', description: 'La familia ya estaba registrada.', active: true, usedIn: ['ADM-TERR'] },
    { id: 'm3', name: 'Otro motivo', description: 'Se detalla en el comentario.', active: true, usedIn: ['ADM-TERR'] },
  ],
};

export function validateCatalogItem(values, existingNames = []) {
  const errors = {};
  const name = (values.name ?? '').trim();
  if (!name) errors.name = 'Escribe el nombre.';
  else if (name.length > 50) errors.name = 'El nombre no puede pasar de 50 caracteres.';
  else if (existingNames.some((other) => other.toLowerCase() === name.toLowerCase())) errors.name = 'Ya existe un elemento con ese nombre.';
  if ((values.description ?? '').length > 120) errors.description = 'La descripción no puede pasar de 120 caracteres.';
  return errors;
}
