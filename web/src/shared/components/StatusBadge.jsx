import { AlertCircle, CheckCircle2, CircleDot, Clock, Info, OctagonAlert, Siren } from 'lucide-react';
import { Status } from './Feedback.jsx';
import { getStatusMeta, getUrgencyMeta } from '../lib/statusCatalog.js';

const toneIcons = { success: CheckCircle2, warning: Clock, danger: AlertCircle, info: Info, neutral: CircleDot };

// Estado del catálogo: <StatusBadge status="activo" />. Siempre texto + ícono.
export function StatusBadge({ status, className }) {
  const { label, tone } = getStatusMeta(status);
  return <Status tone={tone === 'info' ? 'neutral' : tone} icon={toneIcons[tone]} className={tone === 'info' ? `bg-primary-soft text-primary ${className ?? ''}` : className}>{label}</Status>;
}

const urgencyIcons = { 1: CheckCircle2, 2: Clock, 3: OctagonAlert, 4: Siren };

// Urgencia: baja | media | alta | critica.
export function UrgencyBadge({ level, className }) {
  const { label, tone, level: rank } = getUrgencyMeta(level);
  return <Status tone={tone} icon={urgencyIcons[rank] ?? CircleDot} className={className}>Urgencia {label.toLowerCase()}</Status>;
}
