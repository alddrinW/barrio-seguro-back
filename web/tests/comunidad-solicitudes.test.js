import test from 'node:test';
import assert from 'node:assert/strict';

import {
  addSupport,
  canSupport,
  createSampleValues,
  filterRequests,
  getRequestById,
  isValidLink,
  mockRequests,
  remainingSupports,
  supportPercent,
  validateRequest,
} from '../src/features/comunidad/data/mockInfrastructure.js';

test('solicitudes: hay cinco con identificadores únicos', () => {
  assert.equal(mockRequests.length, 5);
  assert.equal(new Set(mockRequests.map((request) => request.id)).size, 5);
});

test('solicitudes: Mis solicitudes solo trae las propias y el estado filtra', () => {
  assert.equal(filterRequests(mockRequests, { scope: 'all' }).length, 5);
  assert.equal(filterRequests(mockRequests, { scope: 'mine' }).length, 4);
  assert.equal(filterRequests(mockRequests, { status: 'atendida' }).length, 1);
  assert.equal(filterRequests(mockRequests, { scope: 'mine', status: 'recolectando' }).length, 0);
});

test('apoyos: porcentaje y apoyos que faltan', () => {
  const obra = getRequestById('obra-1');
  assert.equal(supportPercent(obra), 60);
  assert.equal(remainingSupports(obra), 12);
  assert.equal(remainingSupports(getRequestById('obra-2')), 0);
});

test('apoyos: solo se apoya en recolección, antes de la meta y una vez', () => {
  const obra = getRequestById('obra-1');
  assert.equal(canSupport(obra), true);
  assert.equal(canSupport(obra, true), false);
  assert.equal(canSupport(getRequestById('obra-2')), false);
  assert.equal(canSupport(getRequestById('obra-5')), false);
});

test('apoyos: addSupport devuelve una solicitud nueva y no modifica la original', () => {
  const obra = getRequestById('obra-1');
  const updated = addSupport(obra);
  assert.equal(updated.supports.current, 19);
  assert.equal(obra.supports.current, 18);
});

test('formulario: el ejemplo es válido y los errores tienen mensaje', () => {
  assert.deepEqual(validateRequest(createSampleValues), {});

  const errors = validateRequest({
    ...createSampleValues,
    title: '',
    category: '',
    description: 'Corto.',
    location: ' ',
  });
  assert.deepEqual(Object.keys(errors).sort(), ['category', 'description', 'location', 'title']);
  assert.equal(errors.description, 'Escribe al menos 20 caracteres.');
});

test('formulario: el título admite hasta 80 caracteres', () => {
  assert.deepEqual(validateRequest({ ...createSampleValues, title: 'a'.repeat(80) }), {});
  assert.equal(
    validateRequest({ ...createSampleValues, title: 'a'.repeat(81) }).title,
    'Usa máximo 80 caracteres.',
  );
});

test('enlaces: solo se aceptan direcciones https con dominio', () => {
  assert.equal(isValidLink('https://ejemplo.ec/foto'), true);
  assert.equal(isValidLink('http://ejemplo.ec'), false);
  assert.equal(isValidLink('https://localhost'), false);
  assert.equal(isValidLink('javascript:alert(1)'), false);
  assert.equal(isValidLink('texto cualquiera'), false);
});

test('getRequestById devuelve null si no existe', () => {
  assert.equal(getRequestById('obra-99'), null);
});
