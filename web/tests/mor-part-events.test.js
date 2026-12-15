import test from 'node:test';
import assert from 'node:assert/strict';

import {
    mockEvents,
    getEventById,
    getEventsOfMonth,
    getEventPath,
    getAvailableSpots,
    formatLongDate,
    formatTimeRange,
    formatEventMeta,
    sortEvents,
} from '../src/features/mor-part/data/mockEvents.js';

test('hay cinco eventos ficticios con identificadores únicos', () => {
    assert.equal(mockEvents.length, 5);
    const ids = new Set(mockEvents.map((event) => event.id));
    assert.equal(ids.size, mockEvents.length);
});

test('los eventos de diciembre de 2026 son los cinco y noviembre no tiene', () => {
    assert.equal(getEventsOfMonth(mockEvents, 2026, 11).length, 5);
    assert.equal(getEventsOfMonth(mockEvents, 2026, 10).length, 0);
});

test('sortEvents ordena por fecha sin modificar la lista original', () => {
    const reversed = [...mockEvents].reverse();
    const sorted = sortEvents(reversed);
    assert.deepEqual(
        sorted.map((event) => event.date),
        mockEvents.map((event) => event.date)
    );
    assert.equal(reversed[0].id, mockEvents[mockEvents.length - 1].id);
});

test('formatLongDate escribe la fecha completa en español', () => {
    assert.equal(formatLongDate('2026-12-04'), 'Viernes 4 de diciembre de 2026');
});

test('formatTimeRange y formatEventMeta cubren eventos con y sin hora', () => {
    const taller = getEventById('taller-uso-responsable');
    const jornada = getEventById('jornada-espacios-publicos');

    assert.equal(formatTimeRange(taller), '16:00 a 17:00');
    assert.equal(formatEventMeta(taller), '16:00 · Casa comunal');
    assert.equal(formatTimeRange(jornada), 'Por confirmar');
    assert.equal(formatEventMeta(jornada), 'Hora por confirmar');
});

test('getAvailableSpots descuenta la asistencia del usuario', () => {
    const taller = getEventById('taller-uso-responsable');
    const jornada = getEventById('jornada-espacios-publicos');

    assert.equal(getAvailableSpots(taller, false), 28);
    assert.equal(getAvailableSpots(taller, true), 27);
    assert.equal(getAvailableSpots(jornada, false), null);
});

test('getEventPath genera la ruta de vista previa del detalle', () => {
    assert.equal(
        getEventPath('taller-uso-responsable'),
        '/dev/preview/resident/eventos?evento=taller-uso-responsable'
    );
});

test('getEventById devuelve null si el evento no existe', () => {
    assert.equal(getEventById('no-existe'), null);
});