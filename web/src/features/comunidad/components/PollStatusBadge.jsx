import { AlertCircle, CircleDot, Lock } from 'lucide-react';

import { Status } from '../../../shared/components/Feedback.jsx';
import { POLL_STATUSES } from '../data/mockPolls.js';

const icons = { abierta: CircleDot, cerrada: Lock, anulada: AlertCircle };

// Estado de la votación: siempre texto + icono, nunca solo color.
export function PollStatusBadge({ status }) {
  const { label, tone } = POLL_STATUSES[status] ?? { label: String(status), tone: 'neutral' };
  return (
    <Status tone={tone} icon={icons[status] ?? CircleDot}>
      {label}
    </Status>
  );
}
