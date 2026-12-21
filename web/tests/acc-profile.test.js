import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MOCK_ACC_USERS,
  DEMO_PASSWORD_NOTE,
  validateEditProfileFields,
  submitMockProfileUpdate,
  submitMockPasswordChange,
} from '../src/features/acc/data/mockAcc.js';

test('ACC 13 · Editar perfil: valida nombre completo, teléfono y sector', () => {
  const valid = validateEditProfileFields({
    fullName: 'Ana María Torres',
    phone: '0991234567',
    email: 'ana.torres@barrioseguro.invalid',
    sector: 'Jipiro · Manzana C',
  });
  assert.deepEqual(valid, {});

  const shortName = validateEditProfileFields({
    fullName: 'A',
    phone: '0991234567',
    sector: 'Jipiro',
  });
  assert.match(shortName.fullName, /nombre completo/);

  const invalidPhone = validateEditProfileFields({
    fullName: 'Ana Torres',
    phone: '12345',
    sector: 'Jipiro',
  });
  assert.match(invalidPhone.phone, /teléfono/);

  const shortSector = validateEditProfileFields({
    fullName: 'Ana Torres',
    phone: '0991234567',
    sector: 'Ji',
  });
  assert.match(shortSector.sector, /sector o dirección/);
});

test('ACC 13 · Editar perfil: simula actualización de datos para perfil ficticio', () => {
  const user = MOCK_ACC_USERS[0];
  const result = submitMockProfileUpdate(user, {
    fullName: 'Ana María Torres Celi',
    phone: '0987654321',
    email: user.email,
    sector: 'Jipiro · Manzana B Renovada',
  });
  assert.equal(result.ok, true);
  assert.equal(result.user.fullName, 'Ana María Torres Celi');
  assert.equal(result.user.phone, '0987654321');
  assert.equal(result.user.sector, 'Jipiro · Manzana B Renovada');
});

test('ACC 14 · Cambiar contraseña: valida regla F2, contraseña actual y coincidencia', () => {
  const user = MOCK_ACC_USERS[0];

  const emptyCurrent = submitMockPasswordChange({
    user,
    currentPassword: '',
    newPassword: 'NuevaClave2026!',
    confirmPassword: 'NuevaClave2026!',
  });
  assert.equal(emptyCurrent.ok, false);
  assert.match(emptyCurrent.errors.currentPassword, /contraseña actual/);

  const sameAsCurrent = submitMockPasswordChange({
    user,
    currentPassword: DEMO_PASSWORD_NOTE,
    newPassword: DEMO_PASSWORD_NOTE,
    confirmPassword: DEMO_PASSWORD_NOTE,
  });
  assert.equal(sameAsCurrent.ok, false);
  assert.match(sameAsCurrent.errors.newPassword, /distinta a la contraseña actual/);

  const mismatch = submitMockPasswordChange({
    user,
    currentPassword: DEMO_PASSWORD_NOTE,
    newPassword: 'BarrioSeguro2026!',
    confirmPassword: 'OtraClave2026!',
  });
  assert.equal(mismatch.ok, false);
  assert.match(mismatch.errors.confirmPassword, /no coinciden/);

  const wrongCurrent = submitMockPasswordChange({
    user,
    currentPassword: 'ClaveIncorrecta',
    newPassword: 'BarrioSeguro2026!',
    confirmPassword: 'BarrioSeguro2026!',
  });
  assert.equal(wrongCurrent.ok, false);
  assert.match(wrongCurrent.errors.currentPassword, /no es correcta/);

  const successChange = submitMockPasswordChange({
    user,
    currentPassword: DEMO_PASSWORD_NOTE,
    newPassword: 'BarrioSeguro2026!',
    confirmPassword: 'BarrioSeguro2026!',
  });
  assert.equal(successChange.ok, true);
});
