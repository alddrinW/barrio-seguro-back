import test from 'node:test';
import assert from 'node:assert/strict';
import { demoPlaces, searchPlaces } from '../src/features/mor-map/data/demoPlaces.js';

test('MOR-MAP 02A: seis lugares de ejemplo con identificadores únicos', () => {
  assert.equal(demoPlaces.length, 6);
  assert.equal(new Set(demoPlaces.map((item) => item.id)).size, 6);
  assert.ok(demoPlaces.every(({ x, y }) => x > 0 && x < 100 && y > 0 && y < 100));
});

test('MOR-MAP 02A: busca por nombre y categoría sin distinguir tildes', () => {
  assert.deepEqual(searchPlaces('PARQUE').map(({ id }) => id), ['parque']);
  assert.deepEqual(searchPlaces('area verde').map(({ id }) => id), ['parque']);
  assert.deepEqual(searchPlaces('  MUNICIPIO ').map(({ id }) => id), ['municipio']);
});

test('MOR-MAP 02A: búsqueda vacía y sin coincidencias', () => {
  assert.equal(searchPlaces(' ').length, 6);
  assert.deepEqual(searchPlaces('sin coincidencias'), []);
});
