// Datos ficticios de ADM-TERR 06 / 07. Sin datos reales.
import { matchesQuery } from '../../../shared/lib/filters.js';

export const POINT_TYPES = [
  { value: 'area_verde', label: 'Área verde' },
  { value: 'punto_seguro', label: 'Punto seguro' },
  { value: 'negocio', label: 'Negocio' },
  { value: 'punto_turistico', label: 'Punto turístico' },
  { value: 'municipio', label: 'Municipio' },
  { value: 'infocentro', label: 'Infocentro' },
];

export const VERIFICATION_OPTIONS = [
  { value: 'validado', label: 'Validado' },
  { value: 'por_validar', label: 'Por validar' },
];

export const typeLabel = (type) => POINT_TYPES.find((item) => item.value === type)?.label ?? 'Otro';

export const publicPoints = [
  { id: 'pp-01', name: 'Parque Central del Barrio', type: 'area_verde', verification: 'validado', active: true, reference: 'Frente a la capilla, esquina norte.' },
  { id: 'pp-02', name: 'Casa Comunal', type: 'punto_seguro', verification: 'validado', active: true, reference: 'Junto a la cancha cubierta.' },
  { id: 'pp-03', name: 'Tienda Don Ejemplo', type: 'negocio', verification: 'por_validar', active: true, reference: 'Calle principal, cerca de la parada de bus.' },
  { id: 'pp-04', name: 'Mirador de la Colina', type: 'punto_turistico', verification: 'validado', active: true, reference: 'Al final del sendero este.' },
  { id: 'pp-05', name: 'Oficina Municipal Zonal', type: 'municipio', verification: 'validado', active: true, reference: 'Segundo piso del edificio comunitario.' },
  { id: 'pp-06', name: 'Infocentro Comunitario', type: 'infocentro', verification: 'validado', active: true, reference: 'Planta baja de la escuela.' },
  { id: 'pp-07', name: 'Plazoleta de los Naranjos', type: 'area_verde', verification: 'por_validar', active: true, reference: 'Detrás del mercado.' },
  { id: 'pp-08', name: 'Botiquín Comunal', type: 'punto_seguro', verification: 'por_validar', active: true, reference: 'Dentro de la casa comunal.' },
  { id: 'pp-09', name: 'Panadería La Esquina', type: 'negocio', verification: 'validado', active: true, reference: 'Esquina de la calle segunda.' },
  { id: 'pp-10', name: 'Cancha Deportiva Norte', type: 'area_verde', verification: 'validado', active: false, reference: 'Cerrada por mantenimiento.' },
  { id: 'pp-11', name: 'Refugio Temporal', type: 'punto_seguro', verification: 'validado', active: true, reference: 'Coliseo del barrio.' },
  { id: 'pp-12', name: 'Cabina de Internet Local', type: 'infocentro', verification: 'por_validar', active: false, reference: 'Local en alquiler.' },
  { id: 'pp-13', name: 'Sendero Ecológico', type: 'punto_turistico', verification: 'validado', active: true, reference: 'Entrada junto al puente.' },
  { id: 'pp-14', name: 'Ferretería El Tornillo', type: 'negocio', verification: 'por_validar', active: true, reference: 'Avenida principal.' },
];

export const pointHistory = [
  { id: 'h1', title: 'Punto registrado', time: '02/11/2026 · 10:15', description: 'Registrado por un administrador del sector.', tone: 'info' },
  { id: 'h2', title: 'Marcado como "Por validar"', time: '02/11/2026 · 10:15', tone: 'warning' },
  { id: 'h3', title: 'Referencia corregida', time: '09/11/2026 · 16:40', description: 'Se ajustó el texto de referencia.', tone: 'neutral' },
  { id: 'h4', title: 'Validado en visita de campo', time: '14/11/2026 · 09:05', description: 'Verificado por la directiva del barrio.', tone: 'success' },
];

export const emptyPointFilters = { tipos: [], verificacion: '', estado: '' };

// Filtra por texto, tipos (varios), verificación y estado (activo/inactivo).
export function filterPoints(points, { query = '', tipos = [], verificacion = '', estado = '' } = {}) {
  return points.filter((point) => (
    matchesQuery(query, point.name, typeLabel(point.type), point.reference)
    && (tipos.length === 0 || tipos.includes(point.type))
    && (!verificacion || point.verification === verificacion)
    && (!estado || (estado === 'activo') === point.active)
  ));
}

// Errores por campo, como los devolvería el backend: { campo: mensaje }.
export function validatePoint(values) {
  const errors = {};
  const name = (values.name ?? '').trim();
  if (!name) errors.name = 'Escribe el nombre del punto.';
  else if (name.length < 3) errors.name = 'El nombre debe tener al menos 3 caracteres.';
  else if (name.length > 80) errors.name = 'El nombre no puede pasar de 80 caracteres.';
  if (!POINT_TYPES.some((item) => item.value === values.type)) errors.type = 'Elige un tipo de punto.';
  if ((values.reference ?? '').length > 200) errors.reference = 'La referencia no puede pasar de 200 caracteres.';
  return errors;
}
