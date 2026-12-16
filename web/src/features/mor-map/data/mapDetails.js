import { demoPlaces } from './demoPlaces.js';
import { demoIncidents } from './demoIncidents.js';
import { getMapMetadata } from './mapFilters.js';

// Descripciones ilustrativas: no son recomendaciones ni información verificada.
const descriptions = {
  encuentro: 'Espacio público de reunión. Acceso por confirmar con la directiva.',
  parque: 'Referencia de área verde. Información de ejemplo, no verificada.',
  negocio: 'Referencia de comercio local. Datos de contacto por confirmar.',
  cultura: 'Referencia de recorrido cultural. Información por confirmar.',
  municipio: 'Referencia de atención municipal. Horarios y contacto por confirmar.',
  infocentro: 'Referencia de servicios digitales. Disponibilidad por confirmar.',
};

// Modelo de vista con una lista explícita de campos públicos de demostración.
export function getPublicMapDetail(id, isIncidents = false) {
  const item = (isIncidents ? demoIncidents : demoPlaces).find(entry => entry.id === id);
  const meta = getMapMetadata(id, isIncidents);
  if (!item || !meta) return null;
  const common = { id: item.id, name: item.name, category: item.category, icon: item.icon, sector: meta.sector };
  if (isIncidents) {
    return { ...common, urgency: item.urgency, status: item.status, ageDays: meta.ageDays };
  }
  return { ...common, verification: meta.verification, reference: `Sector ${meta.sector}, Loja (aprox.)`,
    phone: 'No disponible', description: descriptions[item.id] };
}

export function getPlaceReportPath(basePath, id) {
  if (!demoPlaces.some(item => item.id === id)) return null;
  return `${basePath}?${new URLSearchParams({ accion: 'nuevo', lugar: id })}`;
}
