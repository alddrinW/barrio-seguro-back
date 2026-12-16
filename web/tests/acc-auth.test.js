import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCESS_METHODS,
  ACCOUNT_STATUS,
  ACCOUNT_STATUS_META,
  DEMO_PASSWORD_NOTE,
  MOCK_ACC_USERS,
  authenticateMockUser,
  normalizeCedula,
  normalizeIdentifier,
  sanitizeCedulaInput,
  validateLoginFields,
} from '../src/features/acc/data/mockAcc.js';
import { getResidentPath } from '../src/app/navigation/residentNavigation.js';

test('ACC mock data: contiene cinco perfiles únicos y metadatos EST_01 completos', () => {
  assert.equal(MOCK_ACC_USERS.length, 5);
  assert.equal(new Set(MOCK_ACC_USERS.map((u) => u.id)).size, 5);
  assert.equal(new Set(MOCK_ACC_USERS.map((u) => u.email)).size, 5);
  assert.equal(new Set(MOCK_ACC_USERS.map((u) => u.cedula)).size, 5);

  for (const user of MOCK_ACC_USERS) {
    assert.match(user.cedula, /^\d{10}$/);
    assert.ok(user.email.endsWith('.invalid'));
  }

  for (const status of [
    ACCOUNT_STATUS.PENDIENTE,
    ACCOUNT_STATUS.RECHAZADO,
    ACCOUNT_STATUS.SUSPENDIDO,
    ACCOUNT_STATUS.INACTIVO,
  ]) {
    assert.ok(ACCOUNT_STATUS_META[status]);
    assert.ok(ACCOUNT_STATUS_META[status].title);
    assert.ok(ACCOUNT_STATUS_META[status].actionLabel);
  }
});

test('ACC normalización: limpia espacios, guiones y caracteres no numéricos en cédula', () => {
  assert.equal(normalizeCedula(' 1104-567 890 '), '1104567890');
  assert.equal(normalizeCedula('11.045.678-90abc'), '1104567890');
  assert.equal(sanitizeCedulaInput('1104-567-890123'), '1104567890');
  assert.equal(
    normalizeIdentifier(ACCESS_METHODS.CEDULA, ' 1104-567 890 '),
    '1104567890'
  );
  assert.equal(
    normalizeIdentifier(ACCESS_METHODS.EMAIL, '  Ana.Torres@BarrioSeguro.INVALID '),
    'ana.torres@barrioseguro.invalid'
  );
});

test('ACC validación: acepta cédula de 10 dígitos con separadores y rechaza formatos inválidos', () => {
  assert.deepEqual(
    validateLoginFields({
      accessMethod: ACCESS_METHODS.CEDULA,
      identifier: '1104-567 890',
      password: DEMO_PASSWORD_NOTE,
    }),
    {}
  );

  const emptyCedula = validateLoginFields({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '   ',
    password: DEMO_PASSWORD_NOTE,
  });
  assert.match(emptyCedula.identifier, /cédula/);

  const nonNumeric = validateLoginFields({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '110456789a',
    password: DEMO_PASSWORD_NOTE,
  });
  assert.match(nonNumeric.identifier, /dígitos numéricos/);

  const extraLetter = validateLoginFields({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '1104567890a',
    password: DEMO_PASSWORD_NOTE,
  });
  assert.match(extraLetter.identifier, /dígitos numéricos/);

  const shortCedula = validateLoginFields({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '110456789',
    password: DEMO_PASSWORD_NOTE,
  });
  assert.match(shortCedula.identifier, /10 dígitos/);

  const longCedula = validateLoginFields({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '11045678901',
    password: DEMO_PASSWORD_NOTE,
  });
  assert.match(longCedula.identifier, /10 dígitos/);
});

test('ACC validación: valida correo electrónico y contraseña mínima', () => {
  assert.deepEqual(
    validateLoginFields({
      accessMethod: ACCESS_METHODS.EMAIL,
      identifier: 'ana.torres@barrioseguro.invalid',
      password: DEMO_PASSWORD_NOTE,
    }),
    {}
  );

  const invalidEmail = validateLoginFields({
    accessMethod: ACCESS_METHODS.EMAIL,
    identifier: 'correo-invalido',
    password: '123',
  });
  assert.match(invalidEmail.identifier, /correo electrónico válido/);
  assert.match(invalidEmail.password, /6 caracteres/);
});

test('ACC autenticación simulada: distingue acceso activo, credenciales inválidas y estados EST_01', () => {
  const activeByEmail = authenticateMockUser({
    accessMethod: ACCESS_METHODS.EMAIL,
    identifier: '  ANA.TORRES@barrioseguro.invalid ',
    password: DEMO_PASSWORD_NOTE,
  });
  assert.equal(activeByEmail.ok, true);
  assert.equal(activeByEmail.user.fullName, 'Ana Torres');
  assert.equal(getResidentPath('inicio'), '/dev/preview/resident/inicio');

  const activeByCedula = authenticateMockUser({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '1104-567 890',
    password: DEMO_PASSWORD_NOTE,
  });
  assert.equal(activeByCedula.ok, true);
  assert.equal(activeByCedula.user.id, 'acc-demo-01');

  const wrongPassword = authenticateMockUser({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '1104567890',
    password: 'incorrecta',
  });
  assert.equal(wrongPassword.ok, false);
  assert.equal(wrongPassword.reason, 'credentials');

  for (const status of [
    ACCOUNT_STATUS.PENDIENTE,
    ACCOUNT_STATUS.RECHAZADO,
    ACCOUNT_STATUS.SUSPENDIDO,
    ACCOUNT_STATUS.INACTIVO,
  ]) {
    const profile = MOCK_ACC_USERS.find((u) => u.status === status);
    const result = authenticateMockUser({
      accessMethod: ACCESS_METHODS.CEDULA,
      identifier: profile.cedula,
      password: profile.password,
    });
    assert.equal(result.ok, false);
    assert.equal(result.reason, 'status');
    assert.equal(result.user.status, status);
  }
});
