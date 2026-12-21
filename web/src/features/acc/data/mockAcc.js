/**
 * Datos ficticios, normalización y reglas visuales de demostración para ACC (Fase 1).
 * No representa autenticación real ni validación de servidor.
 */

export const ACCESS_METHODS = {
  EMAIL: 'email',
  CEDULA: 'cedula',
};

export const ACCOUNT_STATUS = {
  ACTIVO: 'activo',
  PENDIENTE: 'pendiente',
  RECHAZADO: 'rechazado',
  SUSPENDIDO: 'suspendido',
  INACTIVO: 'inactivo',
};

export const CONSENT_VERSION = 'v1';

export const DEMO_PASSWORD_NOTE = 'Barrio2026!';

export const MOCK_ACC_USERS = [
  {
    id: 'acc-demo-01',
    fullName: 'Ana Torres',
    email: 'ana.torres@barrioseguro.invalid',
    cedula: '1104567890',
    password: DEMO_PASSWORD_NOTE,
    sector: 'Jipiro · Manzana B',
    roleLabel: 'Moradora verificada',
    status: ACCOUNT_STATUS.ACTIVO,
    updatedAt: '10 dic. 2026',
  },
  {
    id: 'acc-demo-02',
    fullName: 'Carlos Mendoza',
    email: 'carlos.mendoza@barrioseguro.invalid',
    cedula: '1102345678',
    password: DEMO_PASSWORD_NOTE,
    sector: 'Jipiro · Sector Norte',
    roleLabel: 'Solicitante de morador',
    status: ACCOUNT_STATUS.PENDIENTE,
    updatedAt: '14 dic. 2026',
    reason: 'La directiva está confirmando tu domicilio en el sector.',
  },
  {
    id: 'acc-demo-03',
    fullName: 'Lucía Paredes',
    email: 'lucia.paredes@barrioseguro.invalid',
    cedula: '1109876543',
    password: DEMO_PASSWORD_NOTE,
    sector: 'Jipiro · Zona Centro',
    roleLabel: 'Solicitud observada',
    status: ACCOUNT_STATUS.RECHAZADO,
    updatedAt: '12 dic. 2026',
    reason: 'La referencia domiciliaria no coincide con el censo del barrio.',
  },
  {
    id: 'acc-demo-04',
    fullName: 'Marco Villavicencio',
    email: 'marco.villavicencio@barrioseguro.invalid',
    cedula: '1105554433',
    password: DEMO_PASSWORD_NOTE,
    sector: 'Jipiro · Parque Lineal',
    roleLabel: 'Cuenta restringida',
    status: ACCOUNT_STATUS.SUSPENDIDO,
    updatedAt: '08 dic. 2026',
    reason: 'Acceso restringido temporalmente por moderación comunitaria.',
  },
  {
    id: 'acc-demo-05',
    fullName: 'Elena Quizhpe',
    email: 'elena.quizhpe@barrioseguro.invalid',
    cedula: '1107778899',
    password: DEMO_PASSWORD_NOTE,
    sector: 'Jipiro · Lote 14',
    roleLabel: 'Cuenta desactivada',
    status: ACCOUNT_STATUS.INACTIVO,
    updatedAt: '25 nov. 2026',
    reason: 'Cuenta dada de baja temporalmente por cambio de domicilio.',
  },
];

export const ACCOUNT_STATUS_META = {
  [ACCOUNT_STATUS.PENDIENTE]: {
    code: 'EST_01 · Pendiente',
    badge: 'Pendiente de aprobación',
    tone: 'warning',
    title: 'Tu cuenta está en revisión',
    description:
      'La directiva de Jipiro validará tu registro antes de habilitar tu acceso.',
    actionLabel: 'Consultar estado',
    actionFeedback:
      'Simulación: solicitud de seguimiento enviada a la directiva (sin envío real).',
  },
  [ACCOUNT_STATUS.RECHAZADO]: {
    code: 'EST_01 · Rechazada',
    badge: 'Solicitud rechazada',
    tone: 'danger',
    title: 'No se aprobó tu solicitud',
    description:
      'Tu registro necesita correcciones antes de poder ingresar a Barrio Seguro.',
    actionLabel: 'Solicitar nueva revisión',
    actionFeedback:
      'Simulación: petición de nueva revisión preparada para la directiva (sin envío real).',
  },
  [ACCOUNT_STATUS.SUSPENDIDO]: {
    code: 'EST_01 · Suspendida',
    badge: 'Cuenta suspendida',
    tone: 'danger',
    title: 'Tu cuenta está suspendida',
    description:
      'El acceso permanece deshabilitado mientras la directiva revisa el caso.',
    actionLabel: 'Solicitar aclaración',
    actionFeedback:
      'Simulación: solicitud de aclaración preparada para presidencia (sin envío real).',
  },
  [ACCOUNT_STATUS.INACTIVO]: {
    code: 'EST_01 · Inactiva',
    badge: 'Cuenta inactiva',
    tone: 'neutral',
    title: 'Tu cuenta está inactiva',
    description:
      'Esta cuenta no tiene acceso activo actualmente. Solicita su reactivación si sigues en el barrio.',
    actionLabel: 'Solicitar reactivación',
    actionFeedback:
      'Simulación: solicitud de reactivación registrada localmente (sin envío real).',
  },
};

export const MOCK_INVITATION_CODES = [
  {
    code: 'INV-JIPIRO-2026',
    valid: true,
    reason: 'VALIDA',
    sector: {
      id: 'sec-jipiro-01',
      name: 'Jipiro · Sector Centro',
      code: 'JIP-01',
      city: 'Loja',
    },
    expiresAt: '31 dic. 2026',
    remainingUses: 8,
    label: 'Código activo (Jipiro)',
  },
  {
    code: 'INV-VENCIDO-2025',
    valid: false,
    reason: 'VENCIDA',
    label: 'Código vencido',
  },
  {
    code: 'INV-AGOTADO-01',
    valid: false,
    reason: 'AGOTADA',
    label: 'Código sin cupos',
  },
];

export const COLLABORATION_TYPES = [
  { value: 'SEGURIDAD', label: 'Apoyo en seguridad comunitaria' },
  { value: 'EMERGENCIAS', label: 'Gestión de riesgos y emergencias' },
  { value: 'INFRAESTRUCTURA', label: 'Mantenimiento e infraestructura' },
  { value: 'SALUD_APOYO', label: 'Salud y red de apoyo social' },
];

export const MOCK_REGISTER_DEMOS = [
  {
    id: 'reg-demo-invite',
    label: 'Nuevo morador con invitación válida',
    description: 'Jipiro · Código INV-JIPIRO-2026',
    values: {
      inviteCode: 'INV-JIPIRO-2026',
      firstName: 'Sofía',
      lastName: 'Cordero',
      cedula: '1103456789',
      email: 'sofia.cordero@barrioseguro.invalid',
      phone: '0991234567',
      address: 'Calle París y Salvador Bustamante Celi, Casa 18',
      familyUnitCode: 'FAM-JIP-021',
      password: DEMO_PASSWORD_NOTE,
      confirmPassword: DEMO_PASSWORD_NOTE,
      consentAccepted: true,
    },
  },
  {
    id: 'reg-demo-direct',
    label: 'Nuevo morador sin código de invitación',
    description: 'Queda pendiente de verificación manual',
    values: {
      inviteCode: '',
      firstName: 'Diego',
      lastName: 'Alvarado',
      cedula: '1106543210',
      email: 'diego.alvarado@barrioseguro.invalid',
      phone: '+593987654321',
      address: 'Av. Pío Jaramillo y Orillas del Zamora, Lote 7',
      familyUnitCode: '',
      password: DEMO_PASSWORD_NOTE,
      confirmPassword: DEMO_PASSWORD_NOTE,
      consentAccepted: true,
    },
  },
];

export const MOCK_COLLABORATOR_DEMOS = [
  {
    id: 'col-demo-01',
    label: 'Enlace de Policía Comunitaria',
    description: 'Apoyo en seguridad · UPC Jipiro',
    values: {
      firstName: 'Patricio',
      lastName: 'Salazar',
      cedula: '1108889900',
      email: 'patricio.salazar@institucion.invalid',
      phone: '0984561230',
      organization: 'UPC Jipiro · Policía Comunitaria',
      collaborationType: 'SEGURIDAD',
      justification:
        'Coordinación de rondas preventivas y seguimiento de alertas vecinales en el sector Jipiro.',
      consentAccepted: true,
    },
  },
  {
    id: 'col-demo-02',
    label: 'Técnica de Gestión de Riesgos',
    description: 'Emergencias · Municipio de Loja',
    values: {
      firstName: 'Gabriela',
      lastName: 'Rojas',
      cedula: '1103332211',
      email: 'gabriela.rojas@institucion.invalid',
      phone: '072570123',
      organization: 'Dirección de Gestión de Riesgos · Loja',
      collaborationType: 'EMERGENCIAS',
      justification:
        'Acompañamiento técnico en puntos seguros y capacitación comunitaria de prevención.',
      consentAccepted: true,
    },
  },
];

/**
 * Elimina espacios, guiones y cualquier carácter no numérico de una cédula.
 */
export function normalizeCedula(value) {
  return String(value ?? '').replace(/\D/g, '');
}

/**
 * Normaliza la entrada del campo cédula conservando como máximo 10 dígitos.
 */
export function sanitizeCedulaInput(value) {
  return normalizeCedula(value).slice(0, 10);
}

/**
 * Enmascara una cédula dejando visibles solo los últimos 4 dígitos (SECURITY.md D5).
 */
export function maskCedula(value) {
  const digits = normalizeCedula(value);
  if (!digits) {
    return '';
  }
  if (digits.length <= 4) {
    return '*'.repeat(digits.length);
  }
  return `${'*'.repeat(digits.length - 4)}${digits.slice(-4)}`;
}

/**
 * Normaliza el identificador según el método de acceso seleccionado.
 */
export function normalizeIdentifier(accessMethod, value) {
  if (accessMethod === ACCESS_METHODS.CEDULA) {
    return normalizeCedula(value);
  }
  return String(value ?? '').trim().toLowerCase();
}

/**
 * Normaliza un teléfono ecuatoriano al formato +593 cuando es válido.
 */
export function normalizePhone(value) {
  const cleaned = String(value ?? '').replace(/[\s()-]/g, '');
  if (!cleaned) {
    return '';
  }
  if (/^\+593\d{8,9}$/.test(cleaned)) {
    return cleaned;
  }
  if (/^593\d{8,9}$/.test(cleaned)) {
    return `+${cleaned}`;
  }
  if (/^0\d{8,9}$/.test(cleaned)) {
    return `+593${cleaned.slice(1)}`;
  }
  if (/^9\d{8}$/.test(cleaned)) {
    return `+593${cleaned}`;
  }
  if (/^[2-7]\d{7}$/.test(cleaned)) {
    return `+593${cleaned}`;
  }
  return cleaned;
}

/**
 * Valida un número de cédula (10 dígitos numéricos tras limpiar separadores).
 */
export function validateCedulaValue(value) {
  const raw = String(value ?? '').trim();
  const withoutSeparators = raw.replace(/[\s-]+/g, '');
  if (!withoutSeparators) {
    return 'Ingresa tu número de cédula.';
  }
  if (!/^\d+$/.test(withoutSeparators)) {
    return 'La cédula solo debe contener dígitos numéricos.';
  }
  if (withoutSeparators.length !== 10) {
    return 'La cédula debe tener exactamente 10 dígitos.';
  }
  return '';
}

/**
 * Valida un correo electrónico.
 */
export function validateEmailValue(value, { required = true } = {}) {
  const raw = String(value ?? '').trim();
  if (!raw) {
    return required ? 'Ingresa tu correo electrónico.' : '';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
    return 'Ingresa un correo electrónico válido (ej. nombre@barrioseguro.invalid).';
  }
  return '';
}

/**
 * Valida teléfono según el formato aceptado por el backend (+593 / 09 / fijo 8 dígitos).
 */
export function validatePhoneValue(value) {
  const cleaned = String(value ?? '').replace(/[\s()-]/g, '');
  if (!cleaned) {
    return 'Ingresa un número de teléfono de contacto.';
  }
  const isValid =
    /^\+593\d{8,9}$/.test(cleaned) ||
    /^593\d{8,9}$/.test(cleaned) ||
    /^0\d{8,9}$/.test(cleaned) ||
    /^9\d{8}$/.test(cleaned) ||
    /^[2-7]\d{7}$/.test(cleaned);
  if (!isValid) {
    return 'Ingresa un teléfono válido (ej. 0991234567 o +593991234567).';
  }
  return '';
}

/**
 * Regla completa de contraseña (CONTRATO_API.md §8 y SECURITY.md F2):
 * 8 a 128 caracteres, al menos una mayúscula y un número.
 */
export function validateStrongPassword(password) {
  const value = String(password ?? '');
  if (!value) {
    return 'Ingresa una contraseña.';
  }
  if (value.length < 8 || value.length > 128) {
    return 'La contraseña debe tener entre 8 y 128 caracteres.';
  }
  if (!/[A-Z]/.test(value) || !/\d/.test(value)) {
    return 'Incluye al menos una letra mayúscula y un número.';
  }
  return '';
}

/**
 * Valida visualmente los campos de inicio de sesión.
 */
export function validateLoginFields({ accessMethod, identifier, password }) {
  const errors = {};

  if (accessMethod === ACCESS_METHODS.CEDULA) {
    const cedulaError = validateCedulaValue(identifier);
    if (cedulaError) {
      errors.identifier = cedulaError;
    }
  } else {
    const emailError = validateEmailValue(identifier);
    if (emailError) {
      errors.identifier = emailError;
    }
  }

  if (!password) {
    errors.password = 'Ingresa tu contraseña.';
  } else if (password.length < 6) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres.';
  }

  return errors;
}

/**
 * Autentica contra los perfiles ficticios de demostración (sin servidor real).
 */
export function authenticateMockUser({ accessMethod, identifier, password }) {
  if (accessMethod === ACCESS_METHODS.CEDULA && validateCedulaValue(identifier)) {
    return {
      ok: false,
      reason: 'credentials',
      message: 'La cédula o la contraseña no coinciden con las cuentas de prueba.',
    };
  }

  const normalized = normalizeIdentifier(accessMethod, identifier);
  const user = MOCK_ACC_USERS.find((item) => {
    const target =
      accessMethod === ACCESS_METHODS.CEDULA
        ? normalizeIdentifier(ACCESS_METHODS.CEDULA, item.cedula)
        : normalizeIdentifier(ACCESS_METHODS.EMAIL, item.email);
    return target === normalized;
  });

  if (!user || user.password !== password) {
    return {
      ok: false,
      reason: 'credentials',
      message:
        accessMethod === ACCESS_METHODS.CEDULA
          ? 'La cédula o la contraseña no coinciden con las cuentas de prueba.'
          : 'El correo electrónico o la contraseña no coinciden con las cuentas de prueba.',
    };
  }

  if (user.status !== ACCOUNT_STATUS.ACTIVO) {
    return {
      ok: false,
      reason: 'status',
      user,
    };
  }

  return {
    ok: true,
    user,
  };
}

/**
 * Valida un código de invitación comunitario ficticio (POST /invitations/validate en fase 2).
 */
export function validateMockInvitation(code) {
  const normalized = String(code ?? '').trim().toUpperCase();
  if (!normalized) {
    return {
      valid: false,
      reason: 'VACIO',
      message: 'Ingresa el código de invitación emitido por tu directiva.',
    };
  }

  const found = MOCK_INVITATION_CODES.find((item) => item.code === normalized);
  if (!found) {
    return {
      valid: false,
      reason: 'INVALIDA',
      message:
        'El código ingresado no es válido o no corresponde a un sector activo.',
    };
  }

  if (found.reason === 'VENCIDA') {
    return {
      valid: false,
      reason: 'VENCIDA',
      message:
        'Este código de invitación ya venció. Solicita uno nuevo a tu directiva.',
    };
  }

  if (found.reason === 'AGOTADA') {
    return {
      valid: false,
      reason: 'AGOTADA',
      message:
        'Este código de invitación alcanzó el máximo de usos permitidos.',
    };
  }

  return {
    valid: true,
    reason: 'VALIDA',
    sector: found.sector,
    expiresAt: found.expiresAt,
    remainingUses: found.remainingUses,
    code: found.code,
  };
}

/**
 * Simula la consulta de validación de morador (por código o cédula de solicitud).
 */
export function checkMockResidentValidation({ inviteCode, cedula }) {
  const hasCode = String(inviteCode ?? '').trim().length > 0;
  const hasCedula = String(cedula ?? '').trim().length > 0;

  if (!hasCode && !hasCedula) {
    return {
      ok: false,
      errors: {
        inviteCode: 'Ingresa un código de invitación o tu número de cédula.',
      },
    };
  }

  if (hasCedula) {
    const cedulaError = validateCedulaValue(cedula);
    if (cedulaError) {
      return {
        ok: false,
        errors: { cedula: cedulaError },
      };
    }

    const normalizedCedula = normalizeCedula(cedula);
    const matchedUser = MOCK_ACC_USERS.find(
      (item) => normalizeCedula(item.cedula) === normalizedCedula
    );

    if (matchedUser) {
      return {
        ok: true,
        type: 'status',
        user: matchedUser,
      };
    }

    if (!hasCode) {
      return {
        ok: false,
        errors: {},
        message:
          'No encontramos una solicitud previa con esa cédula. Si tienes código de invitación, ingrésalo arriba o crea tu cuenta.',
      };
    }
  }

  const invitationResult = validateMockInvitation(inviteCode);
  if (!invitationResult.valid) {
    return {
      ok: false,
      errors: { inviteCode: invitationResult.message },
    };
  }

  return {
    ok: true,
    type: 'invitation',
    invitation: invitationResult,
  };
}

/**
 * Valida visualmente el formulario 04 · Crear cuenta (HU-001 / SECURITY F2 / PRIVACY P2).
 */
export function validateResidentRegisterFields(form) {
  const errors = {};

  if (!String(form.firstName ?? '').trim() || String(form.firstName ?? '').trim().length < 2) {
    errors.firstName = 'Ingresa tus nombres (mínimo 2 caracteres).';
  }
  if (!String(form.lastName ?? '').trim() || String(form.lastName ?? '').trim().length < 2) {
    errors.lastName = 'Ingresa tus apellidos (mínimo 2 caracteres).';
  }

  const cedulaError = validateCedulaValue(form.cedula);
  if (cedulaError) {
    errors.cedula = cedulaError;
  }

  const emailError = validateEmailValue(form.email, { required: false });
  if (emailError) {
    errors.email = emailError;
  }

  const phoneError = validatePhoneValue(form.phone);
  if (phoneError) {
    errors.phone = phoneError;
  }

  const address = String(form.address ?? '').trim();
  if (!address || address.length < 5) {
    errors.address = 'Ingresa tu dirección o referencia domiciliaria (mínimo 5 caracteres).';
  }

  const inviteCode = String(form.inviteCode ?? '').trim();
  if (inviteCode) {
    const inviteCheck = validateMockInvitation(inviteCode);
    if (!inviteCheck.valid) {
      errors.inviteCode = inviteCheck.message;
    }
  }

  const passwordError = validateStrongPassword(form.password);
  if (passwordError) {
    errors.password = passwordError;
  }

  if (!form.confirmPassword) {
    errors.confirmPassword = 'Confirma tu contraseña.';
  } else if (form.password !== form.confirmPassword) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  if (!form.consentAccepted) {
    errors.consentAccepted =
      'Debes aceptar el tratamiento de datos personales para continuar.';
  }

  return errors;
}

/**
 * Valida visualmente el formulario 32 · Registro de colaborador externo.
 */
export function validateCollaboratorRegisterFields(form) {
  const errors = {};

  if (!String(form.firstName ?? '').trim() || String(form.firstName ?? '').trim().length < 2) {
    errors.firstName = 'Ingresa tus nombres (mínimo 2 caracteres).';
  }
  if (!String(form.lastName ?? '').trim() || String(form.lastName ?? '').trim().length < 2) {
    errors.lastName = 'Ingresa tus apellidos (mínimo 2 caracteres).';
  }

  const cedulaError = validateCedulaValue(form.cedula);
  if (cedulaError) {
    errors.cedula = cedulaError;
  }

  const emailError = validateEmailValue(form.email, { required: false });
  if (emailError) {
    errors.email = emailError;
  }

  const phoneError = validatePhoneValue(form.phone);
  if (phoneError) {
    errors.phone = phoneError;
  }

  if (!String(form.organization ?? '').trim() || String(form.organization ?? '').trim().length < 3) {
    errors.organization = 'Indica la institución o entidad a la que perteneces.';
  }

  if (!String(form.collaborationType ?? '').trim()) {
    errors.collaborationType = 'Selecciona el tipo de colaboración.';
  }

  if (!String(form.justification ?? '').trim() || String(form.justification ?? '').trim().length < 10) {
    errors.justification =
      'Describe brevemente el motivo o respaldo de tu vinculación (mínimo 10 caracteres).';
  }

  if (!form.consentAccepted) {
    errors.consentAccepted =
      'Debes aceptar el compromiso de privacidad y uso responsable de datos.';
  }

  return errors;
}

export const DEMO_RECOVERY_TOKEN = 'REC-JIP-2026';
export const DEMO_EXPIRED_RECOVERY_TOKEN = 'REC-EXPIRADO-01';

export const RECOVERY_LINK_STATES = {
  VALID: 'valid',
  EXPIRED: 'expired',
  INVALID: 'invalid',
};

/**
 * Valida la solicitud de recuperación (08 · Recuperar contraseña) usando
 * correo o cédula estricta de 10 dígitos sin letras ni recorte silencioso.
 */
export function validateRecoveryRequest({ accessMethod, identifier }) {
  const errors = {};

  if (accessMethod === ACCESS_METHODS.CEDULA) {
    const cedulaError = validateCedulaValue(identifier);
    if (cedulaError) {
      errors.identifier = cedulaError;
    }
  } else {
    const emailError = validateEmailValue(identifier);
    if (emailError) {
      errors.identifier = emailError;
    }
  }

  return errors;
}

/**
 * Simula el envío de recuperación contra los perfiles ficticios de ACC.
 */
export function submitMockRecoveryRequest({ accessMethod, identifier }) {
  const errors = validateRecoveryRequest({ accessMethod, identifier });
  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      reason: 'validation',
      errors,
      message: 'Revisa el dato ingresado antes de solicitar la recuperación.',
    };
  }

  const normalized = normalizeIdentifier(accessMethod, identifier);
  const user = MOCK_ACC_USERS.find((item) => {
    const target =
      accessMethod === ACCESS_METHODS.CEDULA
        ? normalizeIdentifier(ACCESS_METHODS.CEDULA, item.cedula)
        : normalizeIdentifier(ACCESS_METHODS.EMAIL, item.email);
    return target === normalized;
  });

  if (!user) {
    return {
      ok: false,
      reason: 'not_found',
      message:
        accessMethod === ACCESS_METHODS.CEDULA
          ? 'La cédula ingresada no coincide con ninguna cuenta ficticia de demostración.'
          : 'El correo ingresado no coincide con ninguna cuenta ficticia de demostración.',
    };
  }

  return {
    ok: true,
    user: {
      id: user.id,
      fullName: user.fullName,
      sector: user.sector,
      maskedTarget:
        accessMethod === ACCESS_METHODS.CEDULA
          ? maskCedula(user.cedula)
          : user.email,
    },
    simulatedCode: DEMO_RECOVERY_TOKEN,
    expiresInMinutes: 15,
  };
}

/**
 * Valida visualmente el formulario 10 · Nueva contraseña (regla F2 y coincidencia).
 */
export function validateResetPasswordFields({
  recoveryCode,
  password,
  confirmPassword,
  requireCode = true,
}) {
  const errors = {};

  if (requireCode && !String(recoveryCode ?? '').trim()) {
    errors.recoveryCode = 'Ingresa el código o enlace de recuperación.';
  }

  const passwordError = validateStrongPassword(password);
  if (passwordError) {
    errors.password = passwordError;
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirma tu nueva contraseña.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  return errors;
}

/**
 * Simula el restablecimiento de contraseña y el estado EST_02 (enlace expirado/inválido).
 */
export function submitMockPasswordReset({
  recoveryCode,
  password,
  confirmPassword,
  linkState = RECOVERY_LINK_STATES.VALID,
  requireCode = true,
}) {
  const normalizedCode = String(recoveryCode ?? '').trim().toUpperCase();

  if (
    linkState === RECOVERY_LINK_STATES.EXPIRED ||
    normalizedCode === DEMO_EXPIRED_RECOVERY_TOKEN
  ) {
    return {
      ok: false,
      reason: 'expired',
      statusCode: 'EST_02',
      message:
        'El enlace o código de recuperación ha expirado. Solicita uno nuevo para restablecer tu clave.',
    };
  }

  const errors = validateResetPasswordFields({
    recoveryCode,
    password,
    confirmPassword,
    requireCode,
  });

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      reason: 'validation',
      errors,
      message: 'Revisa los campos marcados antes de guardar tu nueva contraseña.',
    };
  }

  if (
    linkState === RECOVERY_LINK_STATES.INVALID ||
    (requireCode && normalizedCode !== DEMO_RECOVERY_TOKEN)
  ) {
    return {
      ok: false,
      reason: 'invalid_token',
      statusCode: 'EST_02',
      message:
        'El código de recuperación no es válido o ya fue utilizado. Solicita uno nuevo.',
    };
  }

  return {
    ok: true,
    message:
      'Tu contraseña se actualizó en modo demostración. Inicia sesión con tu nueva clave.',
  };
}


/**
 * Valida la edición de perfil (13 · Editar perfil).
 * Nombre (mínimo 2 caracteres), teléfono ecuatoriano válido, correo opcional pero válido, y cédula opcionalmente verificada.
 */
export function validateEditProfileFields(form) {
  const errors = {};

  const fullName = String(form.fullName ?? '').trim();
  if (!fullName || fullName.length < 2) {
    errors.fullName = 'Ingresa tu nombre completo (mínimo 2 caracteres).';
  }

  const phone = String(form.phone ?? '').trim();
  if (phone) {
    const phoneError = validatePhoneValue(phone);
    if (phoneError) {
      errors.phone = phoneError;
    }
  }

  const email = String(form.email ?? '').trim();
  if (email) {
    const emailError = validateEmailValue(email, { required: false });
    if (emailError) {
      errors.email = emailError;
    }
  }

  const sector = String(form.sector ?? '').trim();
  if (!sector || sector.length < 3) {
    errors.sector = 'Ingresa tu sector o dirección (mínimo 3 caracteres).';
  }

  return errors;
}

/**
 * Valida el cambio de contraseña (14 · Cambiar contraseña):
 * Contraseña actual obligatoria, nueva contraseña segura (8-128 caracteres, mayúscula y número),
 * coincidencia en confirmación y validación de que la nueva clave sea distinta a la actual.
 */
export function validateChangePasswordFields({
  currentPassword,
  newPassword,
  confirmPassword,
}) {
  const errors = {};

  if (!String(currentPassword ?? '')) {
    errors.currentPassword = 'Ingresa tu contraseña actual.';
  }

  const passwordError = validateStrongPassword(newPassword);
  if (passwordError) {
    errors.newPassword = passwordError;
  } else if (currentPassword && newPassword === currentPassword) {
    errors.newPassword = 'La nueva contraseña debe ser distinta a la contraseña actual.';
  }

  if (!String(confirmPassword ?? '')) {
    errors.confirmPassword = 'Confirma tu nueva contraseña.';
  } else if (newPassword !== confirmPassword) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  return errors;
}

/**
 * Simula la actualización del perfil de un usuario ficticio.
 */
export function submitMockProfileUpdate(user, form) {
  const errors = validateEditProfileFields(form);
  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      errors,
      message: 'Revisa los campos marcados antes de guardar los cambios.',
    };
  }

  const updatedUser = {
    ...user,
    fullName: String(form.fullName ?? user.fullName).trim(),
    phone: String(form.phone ?? user.phone ?? '').trim(),
    email: String(form.email ?? user.email ?? '').trim(),
    sector: String(form.sector ?? user.sector).trim(),
    updatedAt: '21 dic. 2026',
  };

  return {
    ok: true,
    user: updatedUser,
    message: 'Tus datos de perfil se actualizaron correctamente (simulación local).',
  };
}

/**
 * Simula el cambio de contraseña desde la sección de perfil (14 · Cambiar contraseña).
 */
export function submitMockPasswordChange({
  user,
  currentPassword,
  newPassword,
  confirmPassword,
}) {
  const errors = validateChangePasswordFields({
    currentPassword,
    newPassword,
    confirmPassword,
  });

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      errors,
      message: 'Revisa la información ingresada para cambiar tu contraseña.',
    };
  }

  const expectedPassword = user?.password || DEMO_PASSWORD_NOTE;
  if (currentPassword !== expectedPassword) {
    return {
      ok: false,
      errors: { currentPassword: 'La contraseña actual no es correcta.' },
      message: 'La contraseña actual no coincide con tus credenciales de prueba.',
    };
  }

  return {
    ok: true,
    message: 'Tu contraseña se actualizó con éxito. Usa tu nueva clave en tu próximo inicio de sesión.',
  };
}


/**
 * Datos ficticios de la unidad familiar (ACC 26 · Unidad familiar).
 */
export const MOCK_FAMILY_MEMBERS = [
  {
    id: 'fam-001',
    fullName: 'Roberto Almeida',
    relationship: 'Padre',
    verificationStatus: 'verificado',
    verificationLabel: 'Verificado',
    verificationTone: 'success',
  },
  {
    id: 'fam-002',
    fullName: 'Mariela Almeida',
    relationship: 'Madre',
    verificationStatus: 'verificado',
    verificationLabel: 'Verificado',
    verificationTone: 'success',
  },
  {
    id: 'fam-003',
    fullName: 'Carlos Almeida',
    relationship: 'Hijo',
    verificationStatus: 'pendiente',
    verificationLabel: 'Pendiente',
    verificationTone: 'warning',
  },
  {
    id: 'fam-004',
    fullName: 'Luisa Almeida',
    relationship: 'Hija',
    verificationStatus: 'verificado',
    verificationLabel: 'Verificado',
    verificationTone: 'success',
  },
];

/**
 * Datos ficticios de invitaciones comunitarias (ACC 27 · Invitación comunitaria).
 */
export const MOCK_COMMUNITY_INVITATIONS = [
  {
    id: 'inv-001',
    code: 'INV-JIPIRO-FAM-01',
    status: 'valid',
    sector: 'Jipiro · Sector Centro',
    expiresAt: '31 dic. 2026',
    usesRemaining: 5,
    label: 'Invitación familiar Jipiro',
  },
  {
    id: 'inv-002',
    code: 'INV-EXPIRED-01',
    status: 'expired',
    sector: 'Loja · Centro',
    expiresAt: '15 nov. 2025',
    usesRemaining: 0,
    label: 'Invitación vencida',
  },
  {
    id: 'inv-003',
    code: 'INV-INVALID-01',
    status: 'invalid',
    sector: '—',
    expiresAt: null,
    usesRemaining: 0,
    label: 'Invitación inválida',
  },
  {
    id: 'inv-004',
    code: 'INV-PENDING-01',
    status: 'pending',
    sector: 'Jipiro · Sector Norte',
    expiresAt: '31 ene. 2027',
    usesRemaining: 10,
    label: 'Invitación pendiente',
  },
];

/**
 * Valida visualmente el formulario de agregar familiar (campos obligatorios:
 * nombre completo y parentesco; opcionales: cédula, teléfono y correo validados).
 */
export function validateAddFamilyMemberFields(form) {
  const errors = {};

  const fullName = String(form.fullName ?? '').trim();
  if (!fullName || fullName.length < 2) {
    errors.fullName = 'Ingresa el nombre completo del familiar (mínimo 2 caracteres).';
  }

  if (!String(form.relationship ?? '').trim()) {
    errors.relationship = 'Selecciona el parentesco con el titular de la vivienda.';
  }

  const cedula = String(form.cedula ?? '').trim();
  if (cedula) {
    const cedulaError = validateCedulaValue(cedula);
    if (cedulaError) {
      errors.cedula = cedulaError;
    }
  }

  const phone = String(form.phone ?? '').trim();
  if (phone) {
    const phoneError = validatePhoneValue(phone);
    if (phoneError) {
      errors.phone = phoneError;
    }
  }

  const email = String(form.email ?? '').trim();
  if (email) {
    const emailError = validateEmailValue(email, { required: false });
    if (emailError) {
      errors.email = emailError;
    }
  }

  return errors;
}

/**
 * Valida visualmente un código o enlace de invitación comunitaria (ACC 27).
 * Estados: válido, pendiente, vencido o inválido.
 */
export function validateCommunityInvitation(code) {
  const normalized = String(code ?? '').trim().toUpperCase();

  if (!normalized) {
    return {
      valid: false,
      status: 'empty',
      message: 'Ingresa el código o enlace de invitación comunitaria.',
    };
  }

  const found = MOCK_COMMUNITY_INVITATIONS.find((item) => item.code === normalized);

  if (!found) {
    return {
      valid: false,
      status: 'invalid',
      message: 'El código de invitación no es válido o no corresponde a una invitación activa.',
    };
  }

  if (found.status === 'expired') {
    return {
      valid: false,
      status: 'expired',
      message: 'Esta invitación ya expiró. Solicita una nueva a la directiva del barrio.',
      invitation: found,
    };
  }

  if (found.status === 'invalid') {
    return {
      valid: false,
      status: 'invalid',
      message: 'El código de invitación no se reconoce en el sistema comunitario.',
      invitation: found,
    };
  }

  if (found.status === 'pending') {
    return {
      valid: true,
      status: 'pending',
      message: 'La invitación está pendiente de confirmación por la directiva.',
      invitation: found,
    };
  }

  return {
    valid: true,
    status: 'valid',
    message: 'Código de invitación válido.',
    invitation: found,
  };
}

/** Datos visuales de ACC 31 · Acceso restringido. No provienen de autorización real. */
export const MOCK_RESTRICTED_ACCESS = {
  currentRole: 'Directiva barrial',
  requiredRole: 'Presidencia titular o Superadministración',
  reason:
    'La gestión de traspaso de presidencia requiere que la persona solicitante sea la titular activa del sector.',
  suggestedAction:
    'Verifica que ingresaste con la cuenta institucional correcta o solicita a la presidencia actual que inicie el traspaso.',
};

/** Datos ficticios para ACC 33 y EST_03. No representan personas ni cargos reales. */
export const MOCK_PRESIDENCY_CANDIDATES = [
  {
    id: 'pres-candidate-01',
    fullName: 'María Fernanda Castillo',
    unit: 'Manzana B · Casa 12',
    roleLabel: 'Residente verificada',
    verificationStatus: 'verificado',
  },
  {
    id: 'pres-candidate-02',
    fullName: 'Jorge Armijos',
    unit: 'Manzana C · Casa 04',
    roleLabel: 'Residente verificado',
    verificationStatus: 'verificado',
  },
  {
    id: 'pres-candidate-03',
    fullName: 'Valentina Cueva',
    unit: 'Manzana A · Casa 21',
    roleLabel: 'Residente verificada',
    verificationStatus: 'verificado',
  },
];

export const MOCK_PRESIDENCY_TRANSFER = {
  sector: 'Jipiro · Sector Centro',
  period: '2025–2027',
  currentPresident: {
    id: 'president-demo-01',
    fullName: 'Ana Torres',
    roleLabel: 'Presidenta titular',
  },
  outgoingPresident: null,
  currentRoleLabel: 'Presidenta titular activa',
  suggestedReason: 'Elección barrial ordinaria según acta comunitaria ficticia 04-2026.',
  conditions: [
    'La persona sucesora debe pertenecer al mismo sector y estar verificada.',
    'El historial comunitario se conserva visualmente durante esta demostración.',
    'El cambio requiere una confirmación explícita antes de reflejarse en pantalla.',
  ],
  transferredAt: '',
  history: [],
};

/** Valida los datos previos al modal ACC 33 en modo demostración. */
export function validatePresidencyTransferDraft({ candidateId, reason }) {
  const errors = {};
  const candidate = MOCK_PRESIDENCY_CANDIDATES.find((item) => item.id === candidateId);

  if (!candidate || candidate.verificationStatus !== 'verificado') {
    errors.candidateId = 'Selecciona un residente verificado del sector para continuar.';
  }

  if (String(reason ?? '').trim().length < 10) {
    errors.reason = 'Describe el motivo o referencia del acta con al menos 10 caracteres.';
  }

  return errors;
}

/**
 * Simula EST_03: confirma el traspaso solo en memoria, sin persistencia ni API.
 */
export function confirmMockPresidencyTransfer({
  currentPresident,
  candidate,
  reason,
  confirmationAccepted,
}) {
  const draftErrors = validatePresidencyTransferDraft({
    candidateId: candidate?.id,
    reason,
  });

  if (Object.keys(draftErrors).length > 0) {
    return {
      ok: false,
      statusCode: 'EST_03',
      reason: 'validation',
      message: 'Revisa la persona sucesora y el motivo antes de confirmar el traspaso.',
      errors: draftErrors,
    };
  }

  if (!confirmationAccepted) {
    return {
      ok: false,
      statusCode: 'EST_03',
      reason: 'confirmation_required',
      message: 'Marca la confirmación explícita para registrar el traspaso visual.',
    };
  }

  return {
    ok: true,
    statusCode: 'EST_03',
    message: `El traspaso visual hacia ${candidate.fullName} fue confirmado en esta sesión.`,
    transfer: {
      id: 'transfer-local-est-03',
      previousPresident: currentPresident,
      newPresident: candidate,
      reason: String(reason).trim(),
      transferredAt: '21 dic. 2026 · 10:30',
      status: 'confirmed-local',
    },
  };
}

