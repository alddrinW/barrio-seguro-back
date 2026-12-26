// Datos ficticios de grupos comunitarios. No representan integrantes ni solicitudes reales.

export const GROUP_CATEGORIES = [
  { value: 'Seguridad', label: 'Seguridad' },
  { value: 'Ambiente', label: 'Ambiente' },
  { value: 'Cultura', label: 'Cultura' },
  { value: 'Apoyo vecinal', label: 'Apoyo vecinal' },
  { value: 'Deportes', label: 'Deportes' },
];

export const mockGroups = [
  { id: 'seguridad', name: 'Grupo de seguridad barrial', category: 'Seguridad', description: 'Organización de vigilancia y prevención.', members: 24, reserved: false },
  { id: 'huerto', name: 'Huerto comunitario', category: 'Ambiente', description: 'Cultivo de hortalizas y compostaje.', members: 18, reserved: false },
  { id: 'cultura', name: 'Cultura y tradiciones', category: 'Cultura', description: 'Música, memoria y tradiciones.', members: 16, reserved: false },
  { id: 'apoyo', name: 'Red de apoyo vecinal', category: 'Apoyo vecinal', description: 'Acompañamiento entre vecinos.', members: null, reserved: true },
  { id: 'deporte', name: 'Deporte en el parque', category: 'Deportes', description: 'Caminatas y actividades recreativas.', members: 30, reserved: false },
  { id: 'brigada', name: 'Brigada de prevención', category: 'Seguridad', description: 'Preparación ante emergencias.', members: 12, reserved: false },
];

// Minúsculas y sin tildes, para buscar «musica» y encontrar «Música».
export function normalizeText(value) {
  return String(value).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

export function filterGroups(groups, { query = '', category = '' } = {}) {
  const text = normalizeText(query);
  return groups.filter((group) => {
    if (category && group.category !== category) return false;
    if (!text) return true;
    return normalizeText(`${group.name} ${group.description} ${group.category}`).includes(text);
  });
}

export function getGroupById(id, groups = mockGroups) {
  return groups.find((group) => group.id === id) ?? null;
}

// El número de integrantes de un grupo reservado nunca se muestra.
export function memberLabel(group) {
  return group.reserved ? 'Información reservada' : `${group.members} integrantes`;
}
