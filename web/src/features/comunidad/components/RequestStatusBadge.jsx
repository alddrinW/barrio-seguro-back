import { CheckCircle2, CircleDot, FileText, Send } from 'lucide-react';

import { Status } from '../../../shared/components/Feedback.jsx';
import { cn } from '../../../shared/lib/cn.js';
import { REQUEST_STATUSES } from '../data/mockInfrastructure.js';

const icons = {
  recolectando: CircleDot,
  meta_alcanzada: CheckCircle2,
  documento_generado: FileText,
  presentado: Send,
  atendida: CheckCircle2,
};

// Estado de la solicitud: siempre texto + icono, nunca solo color.
export function RequestStatusBadge({ status, className }) {
  const { label, tone } = REQUEST_STATUSES[status] ?? { label: String(status), tone: 'neutral' };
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
