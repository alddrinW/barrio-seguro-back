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
 * Normaliza el identificador según el método de acceso seleccionado.
 */
export function normalizeIdentifier(accessMethod, value) {
  if (accessMethod === ACCESS_METHODS.CEDULA) {
    return normalizeCedula(value);
  }
  return String(value ?? '').trim().toLowerCase();
}

/**
 * Valida visualmente los campos de inicio de sesión.
 */
export function validateLoginFields({ accessMethod, identifier, password }) {
  const errors = {};
  const raw = String(identifier ?? '').trim();

  if (accessMethod === ACCESS_METHODS.CEDULA) {
    const withoutSeparators = raw.replace(/[\s.-]+/g, '');
    if (!withoutSeparators) {
      errors.identifier = 'Ingresa tu número de cédula.';
    } else if (!/^\d+$/.test(withoutSeparators)) {
      errors.identifier = 'La cédula solo debe contener dígitos numéricos.';
    } else if (withoutSeparators.length !== 10) {
      errors.identifier = 'La cédula debe tener exactamente 10 dígitos.';
    }
  } else {
    if (!raw) {
      errors.identifier = 'Ingresa tu correo electrónico.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
      errors.identifier =
        'Ingresa un correo electrónico válido (ej. nombre@barrioseguro.invalid).';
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
