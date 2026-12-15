// Catálogo único de estados del sistema: etiqueta en español y tono visual.
// Tonos: neutral | success | warning | danger | info. El color siempre va con texto e ícono.

const catalog = {
  // Generales
  activo: { label: 'Activo', tone: 'success' },
  inactivo: { label: 'Inactivo', tone: 'neutral' },
  pendiente: { label: 'Pendiente', tone: 'warning' },
  rechazado: { label: 'Rechazado', tone: 'danger' },
  suspendido: { label: 'Suspendido', tone: 'danger' },
  // Puntos públicos y censo
  en_revision: { label: 'En revisión', tone: 'warning' },
  verificado: { label: 'Verificado', tone: 'success' },
  validado: { label: 'Validado', tone: 'success' },
  por_validar: { label: 'Por validar', tone: 'warning' },
  observado: { label: 'Con observaciones', tone: 'warning' },
  // Vínculos interbarriales
  solicitud_enviada: { label: 'Solicitud enviada', tone: 'info' },
  solicitud_recibida: { label: 'Solicitud recibida', tone: 'warning' },
  finalizado: { label: 'Finalizado', tone: 'neutral' },
  // Casos
  abierto: { label: 'Abierto', tone: 'danger' },
  en_proceso: { label: 'En proceso', tone: 'warning' },
  resuelto: { label: 'Resuelto', tone: 'success' },
  cerrado: { label: 'Cerrado', tone: 'neutral' },
  // Mensajes
  enviado: { label: 'Enviado', tone: 'info' },
  leido: { label: 'Leído', tone: 'success' },
  simulado: { label: 'Simulado', tone: 'neutral' },
};

export function getStatusMeta(status) {
  return catalog[status] ?? { label: String(status ?? 'Sin estado'), tone: 'neutral' };
}

const urgency = {
  baja: { label: 'Baja', level: 1, tone: 'success' },
  media: { label: 'Media', level: 2, tone: 'warning' },
  alta: { label: 'Alta', level: 3, tone: 'danger' },
  critica: { label: 'Crítica', level: 4, tone: 'danger' },
};

export function getUrgencyMeta(level) {
  return urgency[level] ?? { label: 'Sin definir', level: 0, tone: 'neutral' };
}

export const STATUS_KEYS = Object.keys(catalog);
export const URGENCY_KEYS = Object.keys(urgency);
