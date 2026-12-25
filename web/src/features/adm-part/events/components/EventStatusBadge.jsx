import { AlertCircle, CheckCircle2, CircleDot, Clock } from 'lucide-react';
import { Status } from '../../../../shared/components/Feedback.jsx';
import { cn } from '../../../../shared/lib/cn.js';
import { EVENT_STATUSES } from '../data/mockAdminEvents.js';

const icons = {
  programado: Clock,
  en_curso: CircleDot,
  finalizado: CheckCircle2,
  cancelado: AlertCircle,
};

// Estado del evento: siempre texto + icono, nunca solo color.
export function EventStatusBadge({ status, className }) {
  const { label, tone } = EVENT_STATUSES[status] ?? { label: String(status), tone: 'neutral' };
  const isInfo = tone === 'info';

  return (
    <Status
      tone={isInfo ? 'neutral' : tone}
      icon={icons[status] ?? CircleDot}
      className={isInfo ? cn('bg-primary-soft text-primary', className) : className}
    >
      {label}
    </Status>
  );
}
