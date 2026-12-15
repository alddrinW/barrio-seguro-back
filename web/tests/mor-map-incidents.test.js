import test from 'node:test';
import assert from 'node:assert/strict';
import { demoIncidents, searchIncidents, urgencyTone } from '../src/features/mor-map/data/demoIncidents.js';

test('MOR-MAP 02B: seis incidentes ficticios e identificadores únicos', () => {
  assert.equal(demoIncidents.length, 6);
  assert.equal(new Set(demoIncidents.map(item => item.id)).size, 6);
  assert.ok(demoIncidents.every(item => item.status === 'En revisión' && Object.hasOwn(urgencyTone, item.urgency)));
});

test('MOR-MAP 02B: búsqueda por nombre, categoría y urgencia', () => {
  assert.deepEqual(searchIncidents('luminaria').map(item => item.id), ['luminaria']);
  assert.equal(searchIncidents('CRITICA').length, 2);
  assert.deepEqual(searchIncidents('vialidad').map(item => item.id), ['vialidad']);
  assert.equal(searchIncidents('en revision').length, 6);
});

test('MOR-MAP 02B: búsqueda vacía, sin coincidencias y tres urgencias', () => {
  assert.equal(searchIncidents('   ').length, 6);
  assert.equal(searchIncidents('no-existe').length, 0);
  assert.deepEqual(Object.keys(urgencyTone).sort(), ['Baja', 'Crítica', 'Importante'].sort());
});
