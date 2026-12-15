import { useState } from 'react';
import {
  Clock,
  XCircle,
  ShieldAlert,
  UserX,
  ArrowLeft,
  Info,
} from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { ACCOUNT_STATUS, ACCOUNT_STATUS_META } from '../data/mockAcc.js';

const STATUS_ICONS = {
  [ACCOUNT_STATUS.PENDIENTE]: Clock,
  [ACCOUNT_STATUS.RECHAZADO]: XCircle,
  [ACCOUNT_STATUS.SUSPENDIDO]: ShieldAlert,
  [ACCOUNT_STATUS.INACTIVO]: UserX,
};

/**
 * Componente visual directo para los estados de cuenta EST_01
 * (pendiente, rechazada, suspendida e inactiva).
 */
export default function AccountStatus({
  status = ACCOUNT_STATUS.PENDIENTE,
  user = null,
  onBackToLogin,
  onBackToWelcome,
}) {
  const [actionFeedback, setActionFeedback] = useState('');
  const meta =
    ACCOUNT_STATUS_META[status] ||
    ACCOUNT_STATUS_META[ACCOUNT_STATUS.PENDIENTE];
  const Icon = STATUS_ICONS[status] || Clock;

  return (
    <Card className="acc-status-card" aria-labelledby="acc-status-title">
      <div className="acc-status-header">
        <span
          className={`acc-status-icon acc-status-icon--${meta.tone}`}
          aria-hidden="true"
        >
          <Icon size={26} />
        </span>

        <div className="acc-status-heading">
          <div>
            <Status tone={meta.tone}>{meta.badge}</Status>
          </div>
          <h2 id="acc-status-title">{meta.title}</h2>
        </div>
      </div>

      <p>{meta.description}</p>

      {(user?.fullName || user?.reason) && (
        <div className="acc-status-summary">
          {user?.fullName && (
            <p>
              <strong>Cuenta:</strong> {user.fullName}
            </p>
          )}
          {user?.reason && (
            <p className="text-muted">
              <strong>Motivo:</strong> {user.reason}
            </p>
          )}
        </div>
      )}

      {actionFeedback && (
        <div
          className="acc-alert acc-alert--info"
          role="status"
          aria-live="polite"
        >
          <Info size={20} aria-hidden="true" />
          <p>{actionFeedback}</p>
        </div>
      )}

      <div className="acc-status-actions">
        <Button
          variant="primary"
          onClick={() => setActionFeedback(meta.actionFeedback)}
        >
          {meta.actionLabel}
        </Button>

        {onBackToLogin && (
          <Button variant="secondary" onClick={onBackToLogin}>
            <ArrowLeft size={18} aria-hidden="true" />
            Volver a iniciar sesión
          </Button>
        )}
      </div>

      {onBackToWelcome && (
        <div className="acc-form-links">
          <button
            type="button"
            className="acc-text-link"
            onClick={onBackToWelcome}
          >
            Ir a bienvenida
          </button>
        </div>
      )}
    </Card>
  );
}
