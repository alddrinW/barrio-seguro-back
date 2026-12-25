import test from 'node:test';
import assert from 'node:assert/strict';

import {
  adminEvents,
  createSampleValues,
  editSampleValues,
  invalidSampleValues,
  filterEvents,
  formatRange,
  formatShortDate,
  getAdminEventById,
  getNextStatuses,
  summarizeEvents,
  validateEvent,
} from '../src/features/adm-part/events/data/mockAdminEvents.js';

test('el formulario de ejemplo de creación es válido', () => {
  assert.deepEqual(validateEvent(createSampleValues), {});
});

test('el formulario con errores (29) devuelve los seis mensajes del diseño', () => {
  const errors = validateEvent(invalidSampleValues);
  assert.deepEqual(Object.keys(errors).sort(), ['description', 'end', 'locationId', 'place', 'title', 'type']);
  assert.equal(errors.title, 'Usa al menos 5 caracteres.');
  assert.equal(errors.end, 'Fin anterior al inicio.');
  assert.equal(errors.locationId, 'Elige un punto verificado.');
});

test('el formulario de edición exige motivo y no admite cupo menor a los inscritos', () => {
  assert.deepEqual(validateEvent(editSampleValues, { mode: 'edit', enrolled: 32 }), {});

  const errors = validateEvent(
    { ...editSampleValues, capacity: '20', reason: '' },
    { mode: 'edit', enrolled: 32 },
  );
  assert.equal(errors.capacity, 'No puede ser menor a 32 inscritos.');
  assert.equal(errors.reason, 'Escribe el motivo del cambio.');
});

test('filterEvents filtra por mes, tipo, estado y texto, y ordena por inicio', () => {
  assert.equal(filterEvents(adminEvents, { month: '2026-11' }).length, 3);
  assert.equal(filterEvents(adminEvents, { month: '2026-12' }).length, 1);
  assert.equal(filterEvents(adminEvents, { type: 'asamblea' })[0].id, 'EV-002');
  assert.equal(filterEvents(adminEvents, { status: 'cancelado' }).length, 0);
  assert.equal(filterEvents(adminEvents, { query: 'ev-003' })[0].title, 'Taller preventivo');

  const ids = filterEvents(adminEvents, { month: '2026-11' }).map((event) => event.id);
  assert.deepEqual(ids, ['EV-001', 'EV-002', 'EV-003']);
});

test('summarizeEvents cuenta los eventos por estado', () => {
  const summary = summarizeEvents(filterEvents(adminEvents, { month: '2026-11' }));
  assert.deepEqual(summary, { programado: 3, en_curso: 0, finalizado: 0, cancelado: 0 });
});

test('getNextStatuses solo permite avanzar en el ciclo del evento', () => {
  assert.deepEqual(getNextStatuses('programado'), ['en_curso']);
  assert.deepEqual(getNextStatuses('en_curso'), ['finalizado']);
  assert.deepEqual(getNextStatuses('cancelado'), []);
  assert.deepEqual(getNextStatuses('desconocido'), []);
});

test('formatShortDate y formatRange escriben las fechas en español', () => {
  const minga = getAdminEventById('EV-001');
  assert.equal(formatShortDate(minga.start), '28 nov. 2026');
  assert.equal(formatRange(minga), '28 nov. 2026 · 09:00–12:00');
});

test('EV-001 tiene 32 inscritos de 60 cupos y getAdminEventById devuelve null si no existe', () => {
  const minga = getAdminEventById('EV-001');
  assert.equal(minga.enrolled, 32);
  assert.equal(minga.capacity, 60);
  assert.equal(getAdminEventById('EV-999'), null);
});
