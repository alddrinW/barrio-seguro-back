/**
 * Datos ficticios y reglas visuales de demostración para ACC (Fase 1).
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
    reason: 'Tu registro está siendo revisado por la directiva del barrio para confirmar tu domicilio.',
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
    reason: 'El comprobante o referencia domiciliaria no coincide con el sector registrado en el censo.',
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
    reason: 'Acceso suspendido temporalmente por incumplimiento de normas comunitarias vigentes.',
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
    reason: 'La cuenta fue marcada como inactiva tras solicitud de baja temporal o cambio de residencia.',
  },
];

export const ACCOUNT_STATUS_META = {
  [ACCOUNT_STATUS.PENDIENTE]: {
    code: 'EST_01 · Pendiente',
    badge: 'Pendiente de aprobación',
    tone: 'warning',
    title: 'Tu cuenta está pendiente de validación',
    description:
      'La directiva de Jipiro está verificando tu pertenencia al barrio antes de habilitar el acceso completo.',
    guidance: 'Este proceso de demostración suele resolverse en 24 a 48 horas hábiles.',
    primaryActionLabel: 'Consultar estado de validación',
    primaryActionFeedback:
      'Simulación: solicitud de seguimiento enviada a la directiva del sector (sin envío real).',
    secondaryActionLabel: 'Actualizar datos de domicilio',
    secondaryActionFeedback:
      'La actualización de datos se habilitará en la vista 05 · Validar morador (próxima entrega).',
  },
  [ACCOUNT_STATUS.RECHAZADO]: {
    code: 'EST_01 · Rechazada',
    badge: 'Solicitud rechazada',
    tone: 'danger',
    title: 'No se pudo aprobar tu registro',
    description:
      'La solicitud de acceso no superó la validación vecinal. Revisa el motivo indicado abajo para corregir tu información.',
    guidance: 'Puedes volver a enviar tu referencia domiciliaria o comunicarte con la directiva.',
    primaryActionLabel: 'Solicitar nueva revisión',
    primaryActionFeedback:
      'Simulación: se registró una solicitud de nueva revisión para la directiva (sin envío real).',
    secondaryActionLabel: 'Contactar a la directiva',
    secondaryActionFeedback:
      'Simulación: canal de contacto vecinal disponible en la oficina comunal de Jipiro.',
  },
  [ACCOUNT_STATUS.SUSPENDIDO]: {
    code: 'EST_01 · Suspendida',
    badge: 'Cuenta suspendida',
    tone: 'danger',
    title: 'Tu acceso se encuentra suspendido',
    description:
      'Por disposición de moderación vecinal, esta cuenta no puede iniciar sesión ni publicar avisos mientras dure la medida.',
    guidance: 'Si consideras que se trata de un error, puedes presentar una aclaración ante la presidencia.',
    primaryActionLabel: 'Solicitar aclaración',
    primaryActionFeedback:
      'Simulación: solicitud de aclaración preparada para revisión de presidencia (sin envío real).',
    secondaryActionLabel: 'Ver normas comunitarias',
    secondaryActionFeedback:
      'Simulación: resumen de convivencia vecinal disponible al validar con backend en fase 2.',
  },
  [ACCOUNT_STATUS.INACTIVO]: {
    code: 'EST_01 · Inactiva',
    badge: 'Cuenta inactiva',
    tone: 'neutral',
    title: 'Tu cuenta está inactiva',
    description:
      'Esta cuenta no tiene acceso habilitado actualmente porque fue desactivada o permanece sin actividad reciente.',
    guidance: 'Solicita la reactivación si continúas residiendo en el barrio.',
    primaryActionLabel: 'Solicitar reactivación',
    primaryActionFeedback:
      'Simulación: petición de reactivación registrada localmente para demostración (sin envío real).',
    secondaryActionLabel: 'Crear nueva cuenta',
    secondaryActionFeedback:
      'La vista 04 · Crear cuenta estará disponible en la siguiente entrega del módulo ACC.',
  },
};

export function normalizeIdentifier(accessMethod, value) {
  const trimmed = String(value ?? '').trim();
  if (accessMethod === ACCESS_METHODS.CEDULA) {
    return trimmed.replace(/\D/g, '');
  }
  return trimmed.toLowerCase();
}

export function validateLoginFields({ accessMethod, identifier, password }) {
  const errors = {};
  const cleaned = String(identifier ?? '').trim();

  if (accessMethod === ACCESS_METHODS.CEDULA) {
    const digits = cleaned.replace(/[\s-]/g, '');
    if (!digits) {
      errors.identifier = 'Ingresa tu número de cédula.';
    } else if (!/^\d{10}$/.test(digits)) {
      errors.identifier = 'La cédula debe tener exactamente 10 dígitos numéricos.';
    }
  } else {
    if (!cleaned) {
      errors.identifier = 'Ingresa tu correo electrónico.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      errors.identifier = 'Ingresa un correo electrónico válido (ej. nombre@barrioseguro.invalid).';
    }
  }

  if (!password) {
    errors.password = 'Ingresa tu contraseña.';
  } else if (password.length < 6) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres.';
  }

  return errors;
}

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
