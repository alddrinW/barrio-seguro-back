import test from 'node:test';
import assert from 'node:assert/strict';

import { mockInstitutionalContacts } from '../src/features/adm-cuid/data/mockInstitutionalContacts.js';
import { mockWatchRequests } from '../src/features/adm-cuid/data/mockWatchRequests.js';
import { emptyInspectionDraft } from '../src/features/adm-cuid/data/mockInspections.js';
import { emptySupportDraft, emptyAuthorizedDraft } from '../src/features/adm-cuid/data/mockSupportContacts.js';
import {
  contactCounts,
  filterContacts,
  filterWatchRequests,
  nextContactId,
  pageOf,
  validateAssignment,
  validateAuthorized,
  validateContact,
  validateInspection,
  validateSupport,
  watchSummary,
} from '../src/features/adm-cuid/data/adminRules.js';

test('contactos: el directorio de ejemplo conserva el conteo visible', () => {
  const counts = contactCounts(mockInstitutionalContacts);
  assert.equal(counts.total, 9);
  assert.equal(counts.public, 1);
  assert.equal(counts.drafts, 7);
  assert.equal(counts.hidden, 1);
  assert.equal(pageOf(mockInstitutionalContacts, 1).items[0].name, 'ECU 911');
});

test('contactos: filtra por nombre y exige fuente revisada para publicar', () => {
  const found = filterContacts(mockInstitutionalContacts, {
    query: 'ecu',
    service: 'Todos',
    review: 'Todas',
    visibility: 'Todas',
    priority: 'Todas',
  });
  assert.equal(found.length, 1);

  const blocked = validateContact({
    name: 'Canal de ejemplo',
    service: 'Salud',
    audience: 'Solo directiva',
    source: 'https://ejemplo.local/fuente',
    reviewer: 'Pendiente',
    reviewDate: 'Pendiente',
  });
  assert.ok(blocked.reviewer);
  assert.ok(blocked.reviewDate);
  assert.equal(nextContactId(mockInstitutionalContacts), 'CT-010');
});

test('vigilancia: resume y filtra solicitudes de ejemplo', () => {
  const summary = watchSummary(mockWatchRequests);
  assert.deepEqual(summary, { active: 6, pending: 2, finished: 1, total: 9 });

  const pending = filterWatchRequests(mockWatchRequests, {
    code: 'vg-008',
    status: 'Pendiente',
    owner: 'Sin asignar',
  });
  assert.equal(pending.length, 1);
  assert.equal(validateAssignment(mockWatchRequests[0]).assignee, 'Elige una persona autorizada de ejemplo.');
});

test('inspección y apoyo: no se confirman sin el permiso marcado', () => {
  assert.ok(validateInspection(emptyInspectionDraft).evidenceChecked);
  assert.equal(validateSupport(emptySupportDraft).name, 'Escribe un nombre de ejemplo.');
  assert.ok(validateAuthorized(emptyAuthorizedDraft).approved);
});
