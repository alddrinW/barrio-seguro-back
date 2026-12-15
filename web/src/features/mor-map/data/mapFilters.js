import { demoPlaces, searchPlaces } from './demoPlaces.js';
import { demoIncidents, searchIncidents } from './demoIncidents.js';

// Metadatos exclusivamente ficticios para probar los filtros sin modificar
// los seis registros originales ni consultar la API.
const placeMetadata = {
  encuentro: { sector: 'Jipiro', verification: 'Por validar' },
  parque: { sector: 'Jipiro', verification: 'Validado' },
  negocio: { sector: 'Jipiro Alto', verification: 'Por validar' },
  cultura: { sector: 'El Valle', verification: 'Validado' },
  municipio: { sector: 'El Valle', verification: 'Validado' },
  infocentro: { sector: 'Jipiro Alto', verification: 'Validado' },
};
const incidentMetadata = {
  vialidad: { sector: 'Jipiro', ageDays: 2 },
  riesgo: { sector: 'Jipiro', ageDays: 1 },
  luminaria: { sector: 'Jipiro Alto', ageDays: 5 },
  ruido: { sector: 'Jipiro', ageDays: 12 },
  auxilio: { sector: 'El Valle', ageDays: 3 },
  'sin-clasificar': { sector: 'Jipiro Alto', ageDays: 40 },
};
export function getMapMetadata(id, isIncidents = false) {
  const metadata = isIncidents ? incidentMetadata : placeMetadata;
  return Object.hasOwn(metadata, id) ? { ...metadata[id] } : null;
}
export const sectors = ['Jipiro', 'Jipiro Alto', 'El Valle'];
export const placeCategories = [...new Set(demoPlaces.map(item => item.category))];
export const incidentCategories = ['Seguridad', 'Vialidad', 'Servicios', 'Convivencia', 'Emergencias', 'Otros'];
export const dateOptions = [
  { value: '', label: 'Todas las fechas' },
  { value: '7', label: 'Últimos 7 días' },
  { value: '30', label: 'Últimos 30 días' },
];
export function emptyFilters() {
  return { categories: [], sector: '', verification: '', period: '', status: '' };
}
export function activeFilters(filters, isIncidents) {
  return [
    ...filters.categories.map(value => ({ key: 'categories', value, label: value })),
    ...(filters.sector ? [{ key: 'sector', value: filters.sector, label: filters.sector }] : []),
    ...(isIncidents ? [
      ...(filters.period ? [{ key: 'period', value: filters.period, label: dateOptions.find(option => option.value === filters.period)?.label ?? filters.period }] : []),
      ...(filters.status ? [{ key: 'status', value: filters.status, label: filters.status }] : []),
    ] : filters.verification ? [{ key: 'verification', value: filters.verification, label: filters.verification }] : []),
  ];
}
export function removeFilter(filters, key, value) {
  return { ...filters, [key]: key === 'categories' ? filters.categories.filter(category => category !== value) : '' };
}
export function filterMapItems({ isIncidents = false, query = '', filters = emptyFilters() } = {}) {
  const items = isIncidents ? searchIncidents(query) : searchPlaces(query);
  return items.filter(item => {
    const meta = isIncidents ? incidentMetadata[item.id] : placeMetadata[item.id];
    return (!filters.categories.length || filters.categories.includes(item.category))
      && (!filters.sector || meta.sector === filters.sector)
      && (isIncidents
        ? (!filters.period || meta.ageDays <= Number(filters.period)) && (!filters.status || item.status === filters.status)
        : (!filters.verification || meta.verification === filters.verification));
  });
}
