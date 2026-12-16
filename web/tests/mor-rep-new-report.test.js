import test from 'node:test';
import assert from 'node:assert/strict';

import {
  MAX_EVIDENCE_FILES,
  MAX_EVIDENCE_SIZE_BYTES,
  INITIAL_NEW_REPORT,
  DEMO_PREFILLED_REPORT,
  REPORT_CATEGORIES,
  URGENCY_LEVELS,
  VISIBILITY_OPTIONS,
  validateNewReport,
  validateEvidenceFile,
  formatFileSize,
  createMockSubmissionSummary,
} from '../src/features/mor-rep/data/mockReports.js';

test('MOR-REP 10: catálogos ficticios contienen categorías, urgencias y opciones de visibilidad', () => {
  assert.ok(REPORT_CATEGORIES.length >= 5);
  assert.equal(URGENCY_LEVELS.length, 3);
  assert.equal(VISIBILITY_OPTIONS.length, 3);
});

test('MOR-REP 10: rechaza formulario vacío con errores por campo', () => {
  const result = validateNewReport(INITIAL_NEW_REPORT);
  assert.equal(result.valid, false);
  assert.ok(result.errors.title);
  assert.ok(result.errors.location);
  assert.ok(result.errors.description);
});

test('MOR-REP 10: valida correctamente un aviso de demostración completo', () => {
  const result = validateNewReport(DEMO_PREFILLED_REPORT);
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('MOR-REP 11B: valida límite de cantidad, tipo y tamaño de archivos', () => {
  assert.equal(
    validateEvidenceFile({ name: 'foto.jpg', type: 'image/jpeg', size: 250000 }, 0).ok,
    true
  );

  const tooMany = validateEvidenceFile(
    { name: 'extra.png', type: 'image/png', size: 1200 },
    MAX_EVIDENCE_FILES
  );
  assert.equal(tooMany.ok, false);

  const badType = validateEvidenceFile(
    { name: 'script.exe', type: 'application/x-msdownload', size: 1200 },
    0
  );
  assert.equal(badType.ok, false);

  const tooLarge = validateEvidenceFile(
    { name: 'video.mp4', type: 'video/mp4', size: MAX_EVIDENCE_SIZE_BYTES + 1 },
    0
  );
  assert.equal(tooLarge.ok, false);
});

test('MOR-REP 11B/13: formatea tamaños y genera resumen simulado de aviso recibido', () => {
  assert.equal(formatFileSize(500), '1 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.0 MB');

  const summary = createMockSubmissionSummary(DEMO_PREFILLED_REPORT, [
    { id: '1', name: 'poste.jpg', size: 102400 },
  ]);
  assert.match(summary.folio, /^AV-2026-\d{4}$/);
  assert.equal(summary.evidenceCount, 1);
  assert.equal(summary.categoryLabel, 'Alumbrado y vía pública');
});
