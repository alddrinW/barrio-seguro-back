import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCESS_METHODS,
  DEMO_EXPIRED_RECOVERY_TOKEN,
  DEMO_PASSWORD_NOTE,
  DEMO_RECOVERY_TOKEN,
  RECOVERY_LINK_STATES,
  submitMockPasswordReset,
  submitMockRecoveryRequest,
  validateRecoveryRequest,
  validateResetPasswordFields,
} from '../src/features/acc/data/mockAcc.js';

test('ACC 08 · Recuperar contraseña: valida correo y cédula estricta sin letras ni recorte', () => {
  assert.deepEqual(
    validateRecoveryRequest({
      accessMethod: ACCESS_METHODS.EMAIL,
      identifier: 'ana.torres@barrioseguro.invalid',
    }),
    {}
  );

  assert.deepEqual(
    validateRecoveryRequest({
      accessMethod: ACCESS_METHODS.CEDULA,
      identifier: '1104-567 890',
    }),
    {}
  );

  const invalidEmail = validateRecoveryRequest({
    accessMethod: ACCESS_METHODS.EMAIL,
    identifier: 'correo-invalido',
  });
  assert.match(invalidEmail.identifier, /correo electrónico válido/);

  const withLetters = validateRecoveryRequest({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '1104567890a',
  });
  assert.match(withLetters.identifier, /dígitos numéricos/);

  const moreThanTen = validateRecoveryRequest({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '11045678901',
  });
  assert.match(moreThanTen.identifier, /exactamente 10 dígitos/);

  const lessThanTen = validateRecoveryRequest({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '110456789',
  });
  assert.match(lessThanTen.identifier, /exactamente 10 dígitos/);
});

test('ACC 08 · Recuperar contraseña: envía simulación para cuentas ficticias y rechaza no registradas', () => {
  const okEmail = submitMockRecoveryRequest({
    accessMethod: ACCESS_METHODS.EMAIL,
    identifier: '  ANA.TORRES@barrioseguro.invalid ',
  });
  assert.equal(okEmail.ok, true);
  assert.equal(okEmail.simulatedCode, DEMO_RECOVERY_TOKEN);
  assert.equal(okEmail.user.fullName, 'Ana Torres');

  const okCedula = submitMockRecoveryRequest({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '1104567890',
  });
  assert.equal(okCedula.ok, true);
  assert.equal(okCedula.user.maskedTarget, '******7890');

  const notFound = submitMockRecoveryRequest({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '1109999999',
  });
  assert.equal(notFound.ok, false);
  assert.equal(notFound.reason, 'not_found');

  const rejectedLetters = submitMockRecoveryRequest({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '110456789a',
  });
  assert.equal(rejectedLetters.ok, false);
  assert.equal(rejectedLetters.reason, 'validation');
});

test('ACC 10 · Nueva contraseña: valida regla de seguridad, coincidencia y estado EST_02', () => {
  const weak = validateResetPasswordFields({
    recoveryCode: DEMO_RECOVERY_TOKEN,
    password: 'clave',
    confirmPassword: 'clave',
  });
  assert.match(weak.password, /8 y 128/);

  const noUpper = validateResetPasswordFields({
    recoveryCode: DEMO_RECOVERY_TOKEN,
    password: 'barrioseguro1',
    confirmPassword: 'barrioseguro1',
  });
  assert.match(noUpper.password, /mayúscula y un número/);

  const mismatch = validateResetPasswordFields({
    recoveryCode: DEMO_RECOVERY_TOKEN,
    password: DEMO_PASSWORD_NOTE,
    confirmPassword: 'OtraClave2026',
  });
  assert.match(mismatch.confirmPassword, /no coinciden/);

  const validReset = submitMockPasswordReset({
    recoveryCode: DEMO_RECOVERY_TOKEN,
    password: DEMO_PASSWORD_NOTE,
    confirmPassword: DEMO_PASSWORD_NOTE,
  });
  assert.equal(validReset.ok, true);

  const expiredToken = submitMockPasswordReset({
    recoveryCode: DEMO_EXPIRED_RECOVERY_TOKEN,
    password: DEMO_PASSWORD_NOTE,
    confirmPassword: DEMO_PASSWORD_NOTE,
  });
  assert.equal(expiredToken.ok, false);
  assert.equal(expiredToken.statusCode, 'EST_02');
  assert.equal(expiredToken.reason, 'expired');

  const invalidState = submitMockPasswordReset({
    recoveryCode: 'CODIGO-AJENO',
    password: DEMO_PASSWORD_NOTE,
    confirmPassword: DEMO_PASSWORD_NOTE,
    linkState: RECOVERY_LINK_STATES.INVALID,
  });
  assert.equal(invalidState.ok, false);
  assert.equal(invalidState.statusCode, 'EST_02');
});
