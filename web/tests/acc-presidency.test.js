import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MOCK_PRESIDENCY_CANDIDATES,
  MOCK_PRESIDENCY_TRANSFER,
  MOCK_RESTRICTED_ACCESS,
  confirmMockPresidencyTransfer,
  validatePresidencyTransferDraft,
} from '../src/features/acc/data/mockAcc.js';

test('ACC 31 · Acceso restringido: expone rol, permiso, motivo y acción ficticios', () => {
  assert.match(MOCK_RESTRICTED_ACCESS.currentRole, /Directiva/);
  assert.match(MOCK_RESTRICTED_ACCESS.requiredRole, /Presidencia/);
  assert.ok(MOCK_RESTRICTED_ACCESS.reason.length > 20);
  assert.ok(MOCK_RESTRICTED_ACCESS.suggestedAction.length > 20);
});

test('ACC 33 · Presidencia: candidatos ficticios son únicos y están verificados', () => {
  assert.equal(MOCK_PRESIDENCY_CANDIDATES.length, 3);
  assert.equal(
    new Set(MOCK_PRESIDENCY_CANDIDATES.map((candidate) => candidate.id)).size,
    MOCK_PRESIDENCY_CANDIDATES.length
  );
  assert.ok(
    MOCK_PRESIDENCY_CANDIDATES.every(
      (candidate) => candidate.verificationStatus === 'verificado'
    )
  );
  assert.ok(MOCK_PRESIDENCY_TRANSFER.conditions.length >= 3);
});

test('ACC 33 · Presidencia: valida candidato verificado y motivo o acta', () => {
  const errors = validatePresidencyTransferDraft({ candidateId: 'ajeno', reason: 'corta' });
  assert.match(errors.candidateId, /residente verificado/);
  assert.match(errors.reason, /al menos 10 caracteres/);

  assert.deepEqual(
    validatePresidencyTransferDraft({
      candidateId: MOCK_PRESIDENCY_CANDIDATES[0].id,
      reason: MOCK_PRESIDENCY_TRANSFER.suggestedReason,
    }),
    {}
  );
});

test('EST_03 · Traspaso: exige confirmación explícita y actualiza el registro local', () => {
  const payload = {
    currentPresident: MOCK_PRESIDENCY_TRANSFER.currentPresident,
    candidate: MOCK_PRESIDENCY_CANDIDATES[0],
    reason: MOCK_PRESIDENCY_TRANSFER.suggestedReason,
  };
  const withoutConfirmation = confirmMockPresidencyTransfer({
    ...payload,
    confirmationAccepted: false,
  });
  assert.equal(withoutConfirmation.ok, false);
  assert.equal(withoutConfirmation.statusCode, 'EST_03');
  assert.equal(withoutConfirmation.reason, 'confirmation_required');

  const confirmed = confirmMockPresidencyTransfer({ ...payload, confirmationAccepted: true });
  assert.equal(confirmed.ok, true);
  assert.equal(confirmed.statusCode, 'EST_03');
  assert.equal(confirmed.transfer.status, 'confirmed-local');
  assert.equal(confirmed.transfer.newPresident.id, MOCK_PRESIDENCY_CANDIDATES[0].id);
  assert.equal(confirmed.transfer.previousPresident.id, MOCK_PRESIDENCY_TRANSFER.currentPresident.id);
});