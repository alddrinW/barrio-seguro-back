import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MOCK_COMMUNITY_INVITATIONS,
  MOCK_FAMILY_MEMBERS,
  validateAddFamilyMemberFields,
  validateCommunityInvitation,
} from '../src/features/acc/data/mockAcc.js';

test('ACC 26 · Familia: datos ficticios tienen integrantes únicos y estados visuales', () => {
  assert.equal(MOCK_FAMILY_MEMBERS.length, 4);
  assert.equal(new Set(MOCK_FAMILY_MEMBERS.map((member) => member.id)).size, 4);
  assert.ok(MOCK_FAMILY_MEMBERS.every((member) => member.fullName && member.relationship));
  assert.ok(MOCK_FAMILY_MEMBERS.some((member) => member.verificationStatus === 'pendiente'));
});

test('ACC 26 · Familia: valida nombre y parentesco obligatorios, más campos opcionales', () => {
  const requiredErrors = validateAddFamilyMemberFields({});
  assert.match(requiredErrors.fullName, /nombre completo/);
  assert.match(requiredErrors.relationship, /parentesco/);

  assert.deepEqual(validateAddFamilyMemberFields({ fullName: 'Luis Pérez', relationship: 'Hermano' }), {});

  const optionalErrors = validateAddFamilyMemberFields({
    fullName: 'Luis Pérez', relationship: 'Hermano', cedula: '110456789a', phone: '123', email: 'correo-invalido',
  });
  assert.match(optionalErrors.cedula, /dígitos numéricos/);
  assert.match(optionalErrors.phone, /teléfono válido/);
  assert.match(optionalErrors.email, /correo electrónico válido/);
});

test('ACC 27 · Invitación: resuelve estados válida, pendiente, vencida e inválida', () => {
  assert.equal(MOCK_COMMUNITY_INVITATIONS.length, 4);
  assert.equal(validateCommunityInvitation(' inv-jipiro-fam-01 ').status, 'valid');
  assert.equal(validateCommunityInvitation('INV-PENDING-01').status, 'pending');
  assert.equal(validateCommunityInvitation('INV-EXPIRED-01').status, 'expired');
  assert.equal(validateCommunityInvitation('INV-INVALID-01').status, 'invalid');
  assert.equal(validateCommunityInvitation('CODIGO-AJENO').status, 'invalid');
  assert.equal(validateCommunityInvitation('').status, 'empty');
});