import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCESS_METHODS,
  ACCOUNT_STATUS,
  DEMO_PASSWORD_NOTE,
  MOCK_COLLABORATOR_DEMOS,
  MOCK_REGISTER_DEMOS,
  authenticateMockUser,
  checkMockResidentValidation,
  maskCedula,
  normalizePhone,
  validateCollaboratorRegisterFields,
  validateMockInvitation,
  validatePhoneValue,
  validateResidentRegisterFields,
  validateStrongPassword,
} from '../src/features/acc/data/mockAcc.js';

test('ACC privacidad y teléfono: enmascara cédula y normaliza teléfonos ecuatorianos', () => {
  assert.equal(maskCedula('1104567890'), '******7890');
  assert.equal(maskCedula('1104-567-890'), '******7890');
  assert.equal(maskCedula(''), '');

  assert.equal(normalizePhone('0991234567'), '+593991234567');
  assert.equal(normalizePhone('991234567'), '+593991234567');
  assert.equal(normalizePhone('+593 99 123 4567'), '+593991234567');
  assert.equal(normalizePhone('072570123'), '+59372570123');
  assert.equal(validatePhoneValue('0991234567'), '');
  assert.equal(validatePhoneValue('072570123'), '');
  assert.match(validatePhoneValue('123'), /teléfono válido/);
});

test('ACC contraseña segura: exige entre 8 y 128 caracteres, mayúscula y número', () => {
  assert.equal(validateStrongPassword(DEMO_PASSWORD_NOTE), '');
  assert.match(validateStrongPassword('Abc1234'), /8 y 128/);
  assert.match(validateStrongPassword('barrio2026'), /mayúscula/);
  assert.match(validateStrongPassword('BarrioSeguro'), /número/);
});

test('ACC 05 · Validar morador: comprueba códigos válidos, vencidos, agotados y consulta por cédula', () => {
  const validInvite = validateMockInvitation(' inv-jipiro-2026 ');
  assert.equal(validInvite.valid, true);
  assert.equal(validInvite.sector.code, 'JIP-01');

  assert.equal(validateMockInvitation('INV-VENCIDO-2025').reason, 'VENCIDA');
  assert.equal(validateMockInvitation('INV-AGOTADO-01').reason, 'AGOTADA');
  assert.equal(validateMockInvitation('INV-NO-EXISTE').reason, 'INVALIDA');

  const pendingCheck = checkMockResidentValidation({
    inviteCode: '',
    cedula: '1102-345 678',
  });
  assert.equal(pendingCheck.ok, true);
  assert.equal(pendingCheck.type, 'status');
  assert.equal(pendingCheck.user.status, ACCOUNT_STATUS.PENDIENTE);

  const missingBoth = checkMockResidentValidation({
    inviteCode: '',
    cedula: '',
  });
  assert.equal(missingBoth.ok, false);
  assert.ok(missingBoth.errors.inviteCode);
});

test('ACC 04 · Crear cuenta: valida registro completo, consentimiento y coincidencia de clave', () => {
  const validDemo = MOCK_REGISTER_DEMOS[0].values;
  assert.deepEqual(validateResidentRegisterFields(validDemo), {});

  const directDemo = MOCK_REGISTER_DEMOS[1].values;
  assert.deepEqual(validateResidentRegisterFields(directDemo), {});

  const invalid = validateResidentRegisterFields({
    ...validDemo,
    cedula: '11045',
    inviteCode: 'INV-VENCIDO-2025',
    confirmPassword: 'OtraClave1',
    consentAccepted: false,
  });

  assert.match(invalid.cedula, /10 dígitos/);
  assert.match(invalid.inviteCode, /venció/);
  assert.match(invalid.confirmPassword, /no coinciden/);
  assert.match(invalid.consentAccepted, /tratamiento de datos/);
});

test('ACC 04 · Crear cuenta: permite correo vacío pero rechaza correo con formato inválido', () => {
  const validDemo = MOCK_REGISTER_DEMOS[0].values;

  assert.deepEqual(
    validateResidentRegisterFields({ ...validDemo, email: '' }),
    {}
  );
  assert.deepEqual(
    validateResidentRegisterFields({ ...validDemo, email: '   ' }),
    {}
  );
  assert.deepEqual(
    validateResidentRegisterFields({
      ...validDemo,
      email: 'vecino.nuevo@barrioseguro.invalid',
    }),
    {}
  );

  const invalidEmail = validateResidentRegisterFields({
    ...validDemo,
    email: 'correo-sin-dominio',
  });
  assert.match(invalidEmail.email, /correo electrónico válido/);
});

test('ACC cédula estricta: rechaza letras, menos de 10 dígitos y más de 10 dígitos sin recorte', () => {
  const validDemo = MOCK_REGISTER_DEMOS[0].values;

  const withLetters = validateResidentRegisterFields({
    ...validDemo,
    cedula: '110345678a',
  });
  assert.match(withLetters.cedula, /dígitos numéricos/);

  const withDots = validateResidentRegisterFields({
    ...validDemo,
    cedula: '11.0345678',
  });
  assert.match(withDots.cedula, /dígitos numéricos/);

  const moreThanTen = validateResidentRegisterFields({
    ...validDemo,
    cedula: '110345678901',
  });
  assert.match(moreThanTen.cedula, /exactamente 10 dígitos/);

  const lessThanTen = validateResidentRegisterFields({
    ...validDemo,
    cedula: '110345678',
  });
  assert.match(lessThanTen.cedula, /exactamente 10 dígitos/);

  const authWithLetters = authenticateMockUser({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '1104567890abc',
    password: DEMO_PASSWORD_NOTE,
  });
  assert.equal(authWithLetters.ok, false);
  assert.equal(authWithLetters.reason, 'credentials');

  const authWithExtraDigits = authenticateMockUser({
    accessMethod: ACCESS_METHODS.CEDULA,
    identifier: '11045678901',
    password: DEMO_PASSWORD_NOTE,
  });
  assert.equal(authWithExtraDigits.ok, false);
  assert.equal(authWithExtraDigits.reason, 'credentials');
});

test('ACC 32 · Colaborador externo: valida campos institucionales, motivo y consentimiento', () => {
  const validCollab = MOCK_COLLABORATOR_DEMOS[0].values;
  assert.deepEqual(validateCollaboratorRegisterFields(validCollab), {});

  const invalid = validateCollaboratorRegisterFields({
    ...validCollab,
    organization: 'AB',
    collaborationType: '',
    justification: 'Corto',
    consentAccepted: false,
  });

  assert.ok(invalid.organization);
  assert.ok(invalid.collaborationType);
  assert.match(invalid.justification, /10 caracteres/);
  assert.ok(invalid.consentAccepted);
});
