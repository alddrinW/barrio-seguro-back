// Datos ficticios de ADM-TERR 11 / 12. Nunca se guarda una cédula completa: solo la versión enmascarada.
import { matchesQuery } from '../../../shared/lib/filters.js';

// Enmascara una cédula dejando solo los últimos 4 dígitos.
export function maskNationalId(value) {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (digits.length < 4) return null;
  return `${'•'.repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
}

export const CENSUS_STATUS_OPTIONS = [
  { value: 'verificado', label: 'Verificado' },
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'observado', label: 'Con observaciones' },
];

const lastNames = ['Andrade', 'Bravo', 'Castillo', 'Delgado', 'Espinoza', 'Figueroa', 'Gallegos', 'Herrera', 'Ibarra', 'Jaramillo', 'Loaiza', 'Mejía', 'Naranjo', 'Ochoa', 'Paredes', 'Quezada', 'Romero', 'Salinas'];
const blocks = ['Manzana 1', 'Manzana 2', 'Manzana 3', 'Manzana 4'];

export const families = lastNames.map((name, index) => ({
  id: `fam-${String(index + 1).padStart(2, '0')}`,
  name: `Familia ${name}`,
  block: blocks[index % blocks.length],
  members: 1 + ((index * 3) % 6),
  hasMinors: index % 3 === 0,
  status: ['verificado', 'verificado', 'pendiente', 'observado'][index % 4],
  registeredAt: `${String(1 + (index % 28)).padStart(2, '0')}/10/2026`,
}));

export function filterFamilies(list, { query = '', status = '' } = {}) {
  return list.filter((family) => matchesQuery(query, family.name, family.block) && (!status || family.status === status));
}

export function summarizeFamilies(list) {
  const members = list.reduce((total, family) => total + family.members, 0);
  return {
    families: list.length,
    members,
    verified: list.filter((family) => family.status === 'verificado').length,
    pending: list.filter((family) => family.status !== 'verificado').length,
    withMinors: list.filter((family) => family.hasMinors).length,
  };
}

export const RELATIONSHIPS = [
  { value: 'titular', label: 'Titular del hogar' },
  { value: 'pareja', label: 'Pareja' },
  { value: 'hijo', label: 'Hijo o hija' },
  { value: 'familiar', label: 'Otro familiar' },
];

export const AGE_GROUPS = [
  { value: 'menor', label: 'Menor de edad' },
  { value: 'adulto', label: 'Adulto' },
  { value: 'mayor', label: 'Adulto mayor' },
];

export const familyDetail = {
  id: 'fam-03',
  name: 'Familia Castillo',
  block: 'Manzana 3',
  status: 'observado',
  registeredAt: '03/10/2026',
  note: 'Falta confirmar el teléfono de contacto del titular.',
  residents: [
    { id: 'res-01', name: 'Marta Castillo', relationship: 'titular', ageGroup: 'adulto', nationalIdMasked: maskNationalId('1100000001'), phone: '0990000001', hasAccount: true },
    { id: 'res-02', name: 'Luis Castillo', relationship: 'pareja', ageGroup: 'adulto', nationalIdMasked: maskNationalId('1100000002'), phone: null, hasAccount: false },
    { id: 'res-03', name: 'Ana Castillo', relationship: 'hijo', ageGroup: 'menor', nationalIdMasked: null, phone: null, hasAccount: false },
    { id: 'res-04', name: 'Rosa Castillo', relationship: 'familiar', ageGroup: 'mayor', nationalIdMasked: maskNationalId('1100000004'), phone: null, hasAccount: false },
  ],
};

export const relationshipLabel = (value) => RELATIONSHIPS.find((item) => item.value === value)?.label ?? 'Otro';
export const ageGroupLabel = (value) => AGE_GROUPS.find((item) => item.value === value)?.label ?? 'Sin dato';

// Valida el registro de una familia (11A). Errores por campo; los integrantes se indexan: members.0.name
export function validateFamily({ familyName = '', block = '', members = [] }) {
  const errors = {};
  if (!familyName.trim()) errors.familyName = 'Escribe el apellido o nombre de la familia.';
  if (!block) errors.block = 'Elige la manzana.';
  if (members.length === 0) errors.members = 'Agrega al menos un integrante.';
  members.forEach((member, index) => {
    if (!member.name?.trim()) errors[`members.${index}.name`] = 'Escribe el nombre.';
    if (!member.relationship) errors[`members.${index}.relationship`] = 'Elige el parentesco.';
    if (!member.ageGroup) errors[`members.${index}.ageGroup`] = 'Elige el grupo de edad.';
  });
  return errors;
}

export function validateResident(values) {
  const errors = {};
  if (!values.name?.trim()) errors.name = 'Escribe el nombre.';
  if (!values.relationship) errors.relationship = 'Elige el parentesco.';
  if (!values.ageGroup) errors.ageGroup = 'Elige el grupo de edad.';
  if (values.phone && !/^\d{9,10}$/.test(values.phone)) errors.phone = 'El teléfono debe tener 9 o 10 dígitos.';
  return errors;
}
