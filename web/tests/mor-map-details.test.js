import test from 'node:test';
import assert from 'node:assert/strict';
import { demoPlaces } from '../src/features/mor-map/data/demoPlaces.js';
import { demoIncidents } from '../src/features/mor-map/data/demoIncidents.js';
import { getPublicMapDetail, getPlaceReportPath } from '../src/features/mor-map/data/mapDetails.js';
import { getMapMetadata, filterMapItems } from '../src/features/mor-map/data/mapFilters.js';

test('MOR-MAP 04A: todos los lugares disponen de ficha pública ficticia', () => {
  for (const item of demoPlaces) {
    const detail = getPublicMapDetail(item.id);
    assert.equal(detail.name, item.name);
    assert.ok(detail.description);
    assert.equal(detail.phone, 'No disponible');
    assert.ok(detail.reference.includes(detail.sector));
  }
});
test('MOR-MAP 04A: verificación coincide con los filtros y no modifica metadatos', () => {
  assert.equal(getPublicMapDetail('encuentro').verification, 'Por validar');
  assert.equal(getPublicMapDetail('parque').verification, 'Validado');
  const meta = getMapMetadata('encuentro'); meta.sector = 'Otro';
  assert.equal(getMapMetadata('encuentro').sector, 'Jipiro');
});
test('MOR-MAP 04B: todos los incidentes conservan urgencia y estado', () => {
  for (const item of demoIncidents) {
    const detail = getPublicMapDetail(item.id, true);
    assert.equal(detail.urgency, item.urgency);
    assert.equal(detail.status, item.status);
    assert.equal(detail.sector, getMapMetadata(item.id, true).sector);
    assert.ok(Number.isInteger(detail.ageDays));
  }
});
test('MOR-MAP fichas: solo campos permitidos, sin coordenadas ni datos privados', () => {
  const incidentKeys = ['id','name','category','icon','sector','urgency','status','ageDays'].sort();
  const placeKeys = ['id','name','category','icon','sector','verification','reference','phone','description'].sort();
  assert.deepEqual(Object.keys(getPublicMapDetail('vialidad', true)).sort(), incidentKeys);
  assert.deepEqual(Object.keys(getPublicMapDetail('parque')).sort(), placeKeys);
});
test('MOR-MAP fichas: identificadores inválidos y mezcla de vistas se rechazan', () => {
  assert.equal(getPublicMapDetail('vialidad'), null);
  assert.equal(getPublicMapDetail('parque', true), null);
  assert.equal(getPublicMapDetail('inexistente'), null);
  assert.equal(getMapMetadata('constructor'), null);
});
test('MOR-MAP 04A: enlace provisional al nuevo aviso conserva identificador público', () => {
  const base = '/dev/preview/resident/avisos';
  assert.equal(getPlaceReportPath(base, 'encuentro'), `${base}?accion=nuevo&lugar=encuentro`);
  assert.equal(getPlaceReportPath(base, 'vialidad'), null);
  assert.equal(filterMapItems({query: 'parque'})[0].id, getPublicMapDetail('parque').id);
});
