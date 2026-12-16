export const MAX_EVIDENCE_FILES = 10;
export const MAX_EVIDENCE_SIZE_MB = 10;
export const MAX_EVIDENCE_SIZE_BYTES = MAX_EVIDENCE_SIZE_MB * 1024 * 1024;

export const ACCEPTED_EVIDENCE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'application/pdf',
];

export const REPORT_CATEGORIES = [
  {
    id: 'alumbrado',
    label: 'Alumbrado y vía pública',
    description: 'Postes apagados, veredas dañadas o señalización caída.',
  },
  {
    id: 'actividad',
    label: 'Actividad sospechosa',
    description: 'Vehículos o movimientos inusuales en el sector.',
  },
  {
    id: 'infraestructura',
    label: 'Infraestructura barrial',
    description: 'Alcantarillas, parques, bancas o juegos en mal estado.',
  },
  {
    id: 'convivencia',
    label: 'Convivencia vecinal',
    description: 'Ruido excesivo, obstrucción de accesos o residuos.',
  },
  {
    id: 'mascota',
    label: 'Mascota extraviada',
    description: 'Búsqueda o hallazgo de animales domésticos en el barrio.',
  },
  {
    id: 'otro',
    label: 'Otro aviso',
    description: 'Otra novedad comunitaria que requiera seguimiento.',
  },
];

export const URGENCY_LEVELS = [
  {
    id: 'low',
    label: 'Baja',
    badge: 'Informativo',
    description: 'Situación de mantenimiento o aviso preventivo sin riesgo inmediato.',
    tone: 'neutral',
  },
  {
    id: 'important',
    label: 'Importante',
    badge: 'Atención pronta',
    description: 'Requiere revisión oportuna de la directiva o prevención vecinal.',
    tone: 'warning',
  },
  {
    id: 'critical',
    label: 'Crítica',
    badge: 'Prioridad alta',
    description: 'Incidente serio en curso. Si hay peligro inmediato, llama al 911.',
    tone: 'danger',
  },
];

export const VISIBILITY_OPTIONS = [
  {
    id: 'sector',
    label: 'Vecinos verificados y directiva',
    summary: 'Visible para el sector Jipiro',
    description:
      'Tu aviso aparece en el mapa y listado vecinal con tu nombre para alertar al barrio.',
    badge: 'Comunitario',
  },
  {
    id: 'anonimo_vecinos',
    label: 'Identidad reservada ante vecinos',
    summary: 'Nombre oculto para vecinos',
    description:
      'Los vecinos ven el aviso sin tu nombre. Solo la directiva conserva la referencia interna.',
    badge: 'Reservado',
  },
  {
    id: 'directiva',
    label: 'Solo directiva del sector',
    summary: 'Visible solo para directiva',
    description:
      'No se publica en el mapa general. Se atiende de forma interna por la directiva.',
    badge: 'Privado',
  },
];

export const INITIAL_NEW_REPORT = {
  title: '',
  categoryId: 'alumbrado',
  urgencyId: 'important',
  location: '',
  description: '',
  visibilityId: 'sector',
  notifyUpdates: true,
};

export const DEMO_PREFILLED_REPORT = {
  title: 'Luminaria apagada en esquina de parque Jipiro',
  categoryId: 'alumbrado',
  urgencyId: 'important',
  location: 'Av. Salvador Bustamante Celi y pasaje Los Alamos',
  description:
    'La luminaria frente al acceso norte del parque permanece apagada desde hace dos noches y dificulta el paso peatonal.',
  visibilityId: 'sector',
  notifyUpdates: true,
};

export function getCategoryById(categoryId) {
  return REPORT_CATEGORIES.find((item) => item.id === categoryId) ?? null;
}

export function getUrgencyById(urgencyId) {
  return URGENCY_LEVELS.find((item) => item.id === urgencyId) ?? null;
}

export function getVisibilityById(visibilityId) {
  return VISIBILITY_OPTIONS.find((item) => item.id === visibilityId) ?? VISIBILITY_OPTIONS[0];
}

export function validateNewReport(form) {
  const errors = {};
  const title = (form?.title ?? '').trim();
  const location = (form?.location ?? '').trim();
  const description = (form?.description ?? '').trim();

  if (title.length < 5) {
    errors.title = 'Escribe un título claro de al menos 5 caracteres.';
  } else if (title.length > 90) {
    errors.title = 'El título no debe superar los 90 caracteres.';
  }

  if (!getCategoryById(form?.categoryId)) {
    errors.categoryId = 'Selecciona una categoría para el aviso.';
  }

  if (!getUrgencyById(form?.urgencyId)) {
    errors.urgencyId = 'Selecciona el nivel de urgencia.';
  }

  if (location.length < 5) {
    errors.location = 'Indica una referencia o dirección aproximada (mínimo 5 caracteres).';
  }

  if (description.length < 15) {
    errors.description = 'Describe lo ocurrido con al menos 15 caracteres.';
  }

  if (!VISIBILITY_OPTIONS.some((item) => item.id === form?.visibilityId)) {
    errors.visibilityId = 'Elige quién puede ver este aviso.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateEvidenceFile(file, currentCount = 0) {
  if (currentCount >= MAX_EVIDENCE_FILES) {
    return {
      ok: false,
      error: `Solo puedes adjuntar hasta ${MAX_EVIDENCE_FILES} archivos por aviso.`,
    };
  }

  if (!file || typeof file.name !== 'string') {
    return {
      ok: false,
      error: 'Archivo no válido.',
    };
  }

  if (file.type && !ACCEPTED_EVIDENCE_MIME_TYPES.includes(file.type)) {
    return {
      ok: false,
      error: `"${file.name}" no tiene un formato permitido (JPG, PNG, WEBP, MP4 o PDF).`,
    };
  }

  if (typeof file.size === 'number' && file.size > MAX_EVIDENCE_SIZE_BYTES) {
    return {
      ok: false,
      error: `"${file.name}" supera el límite visual de ${MAX_EVIDENCE_SIZE_MB} MB.`,
    };
  }

  return { ok: true, error: '' };
}

export function formatFileSize(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) {
    return '0 KB';
  }
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function createMockSubmissionSummary(form, attachments = []) {
  const category = getCategoryById(form.categoryId);
  const urgency = getUrgencyById(form.urgencyId);
  const visibility = getVisibilityById(form.visibilityId);
  const seed = Math.abs(
    `${form.title}${form.location}`.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 104)
  );
  const codeNumber = String(1000 + (seed % 8999));

  return {
    folio: `AV-2026-${codeNumber}`,
    submittedAt: 'Hoy · Registro simulado',
    statusLabel: 'Recibido (simulación)',
    title: form.title.trim(),
    location: form.location.trim(),
    categoryLabel: category?.label ?? 'Sin categoría',
    urgencyLabel: urgency?.label ?? 'Informativo',
    visibilityLabel: visibility.label,
    evidenceCount: attachments.length,
    notifyUpdates: Boolean(form.notifyUpdates),
  };
}
