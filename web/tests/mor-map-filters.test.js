import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyFilters, activeFilters, removeFilter, filterMapItems } from '../src/features/mor-map/data/mapFilters.js';

const run = (filters = {}, isIncidents = false, query = '') => filterMapItems({ isIncidents, query, filters: { ...emptyFilters(), ...filters } }).map(item => item.id);
test('MOR-MAP filtros: sin filtros conserva seis elementos por vista', () => {
  assert.equal(run().length, 6); assert.equal(run({}, true).length, 6);
});
test('MOR-MAP 03A: categorías múltiples se combinan con OR', () => {
  assert.deepEqual(run({ categories: ['Punto seguro', 'Área verde'] }), ['encuentro', 'parque']);
});
test('MOR-MAP 03A: sector y verificación se combinan con AND', () => {
  assert.deepEqual(run({ sector: 'Jipiro', verification: 'Validado' }), ['parque']);
});
test('MOR-MAP 03B: fecha de demostración y estado', () => {
  assert.equal(run({ period: '7', status: 'En revisión' }, true).length, 4);
  assert.equal(run({ status: 'Recibido' }, true).length, 0);
});
test('MOR-MAP 03B: categoría, sector y estado sin coincidencias', () => {
  assert.deepEqual(run({ categories: ['Vialidad'], sector: 'Jipiro Alto', status: 'En revisión' }, true), []);
});
test('MOR-MAP 27A: combina búsqueda sin tildes y filtros', () => {
  assert.deepEqual(run({ categories: ['Punto seguro', 'Área verde'] }, false, 'area verde'), ['parque']);
});
test('MOR-MAP 27B: quitar filtro no modifica el original y limpiar recupera datos', () => {
  const applied = { ...emptyFilters(), categories: ['Punto seguro', 'Área verde'], sector: 'Jipiro' };
  const next = removeFilter(applied, 'categories', 'Área verde');
  assert.deepEqual(next.categories, ['Punto seguro']);
  assert.equal(activeFilters(next, false).length, 2);
  assert.equal(activeFilters(applied, false).length, 3);
  assert.equal(run().length, 6);
});
test('MOR-MAP filtros: cuenta únicamente criterios de la vista activa', () => {
  const filters = { ...emptyFilters(), categories: ['Vialidad'], sector: 'Jipiro', period: '7', status: 'En revisión', verification: 'Validado' };
  assert.equal(activeFilters(filters, true).length, 4);
  assert.equal(activeFilters(filters, false).length, 3);
  assert.equal(activeFilters(emptyFilters(), false).length, 0);
});
