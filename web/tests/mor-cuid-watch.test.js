import test from 'node:test';
import assert from 'node:assert/strict';

import { mockWatchRequests } from '../src/features/mor-cuid/data/mockWatchRequests.js';
import {
  absenceSummary,
  accessSentence,
  buildMonthCells,
  createWatchRequest,
  dateParts,
  exampleAbsenceDraft,
  formatInputDate,
  formatStayRange,
  nextRequestId,
  requestMeta,
  timelineFor,
  trackingSummary,
  validateAbsence,
  validateTrustedContact,
} from '../src/features/mor-cuid/data/watchFormat.js';
import {
  createHelpRequest,
  validateHelp,
} from '../src/features/mor-cuid/data/helpFormat.js';

const validAbsence = {
  ...exampleAbsenceDraft,
  address: 'Calle de ejemplo 10',
  trustedPhone: '0990000000',
  consent: true,
};

test('ausencia: formatea los rangos del ejemplo', () => {
  assert.equal(
    formatStayRange('2026-12-10', '2026-12-17'),
    '10–17 dic. 2026',
  );
  assert.equal(
    formatStayRange('2026-11-20', '2026-11-24'),
    '20–24 nov. 2026',
  );
  assert.equal(formatInputDate('2026-12-10'), '10/12/2026');
  assert.equal(dateParts('2026-02-31'), null);
});

test('ausencia: exige datos minimos y rechaza codigos', () => {
  const missing = validateAbsence(exampleAbsenceDraft);
  assert.ok(missing.address);
  assert.ok(missing.trustedPhone);
  assert.ok(missing.consent);

  const earlyReturn = validateAbsence({
    ...validAbsence,
    returnDate: '2026-12-01',
  });
  assert.match(earlyReturn.returnDate, /anterior/);

  const withCode = validateAbsence({
    ...validAbsence,
    notes: 'código de la puerta',
  });
  assert.ok(withCode.notes);

  assert.deepEqual(validateAbsence(validAbsence), {});
});

test('vigilancia: resume, numera y arma el seguimiento', () => {
  assert.match(
    absenceSummary(exampleAbsenceDraft),
    /Dirección privada de ejemplo · Sector Jipiro/,
  );

  assert.equal(nextRequestId(mockWatchRequests), 'CV-016');
  assert.equal(requestMeta(mockWatchRequests[0]), '10–17 dic. 2026 · Ejemplo');

  const created = createWatchRequest(validAbsence, {
    id: 'CV-016',
    includeCoordinator: true,
    extraContact: null,
  });

  assert.equal(created.status, 'en_revision');
  assert.equal(timelineFor(created)[1].state, 'current');
  assert.equal(timelineFor(mockWatchRequests[1]).at(-1).state, 'current');
  assert.match(trackingSummary(mockWatchRequests[0]), /Sin asignación|no hay vigilancia/i);
  assert.match(accessSentence(mockWatchRequests[0]), /Ana Torres es titular/);
  assert.match(accessSentence(mockWatchRequests[0]), /Lucía Vega es coordinadora autorizada/);
});

test('calendario: diciembre 2026 empieza en martes', () => {
  const cells = buildMonthCells(2026, 11);
  assert.equal(cells[0], null);
  assert.equal(cells[1], '2026-12-01');
  assert.equal(cells.at(-1), '2026-12-31');
});

test('contacto de confianza: valida nombre y telefono de ejemplo', () => {
  const errors = validateTrustedContact({ name: 'Li', phone: '123' });
  assert.ok(errors.name);
  assert.ok(errors.phone);
  assert.deepEqual(
    validateTrustedContact({ name: 'Familiar ejemplo', phone: '0980000000' }),
    {},
  );
});

test('ayuda privada: no avanza sin medio ni permiso', () => {
  const errors = validateHelp({
    type: 'apoyo',
    channel: '',
    schedule: '',
    consent: false,
  });

  assert.ok(errors.channel);
  assert.ok(errors.consent);
  assert.equal(errors.type, undefined);

  const received = createHelpRequest({
    type: 'apoyo',
    channel: 'llamada',
    schedule: 'Tardes',
    consent: true,
  });

  assert.equal(received.typeLabel, 'Apoyo social o acompañamiento');
  assert.equal(received.permission, true);
});
