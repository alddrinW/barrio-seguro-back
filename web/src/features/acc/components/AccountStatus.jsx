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
 * Pantalla/panel visual para los estados de cuenta EST_01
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
    <Card
      className="acc-status-card"
      aria-labelledby="acc-status-title"
    >
      <div className="acc-status-header">
        <span
          className={`acc-status-icon acc-status-icon--${meta.tone}`}
          aria-hidden="true"
        >
          <Icon size={28} />
        </span>

        <div className="acc-status-heading">
          <div>
            <Status tone={meta.tone}>{meta.badge}</Status>
          </div>
          <span className="eyebrow">{meta.code}</span>
          <h2 id="acc-status-title">{meta.title}</h2>
        </div>
      </div>

      <p>{meta.description}</p>
      <p className="muted">{meta.guidance}</p>

      <div className="acc-status-details">
        {user && (
          <dl>
            <div>
              <dt>Morador</dt>
              <dd>{user.fullName}</dd>
            </div>
            <div>
              <dt>Sector</dt>
              <dd>{user.sector}</dd>
            </div>
            <div>
              <dt>Identificador</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Última actualización</dt>
              <dd>{user.updatedAt}</dd>
            </div>
          </dl>
        )}

        {user?.reason && (
          <p className="acc-status-reason">
            <strong>Detalle registrado:</strong> {user.reason}
          </p>
        )}
      </div>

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
          onClick={() => setActionFeedback(meta.primaryActionFeedback)}
        >
          {meta.primaryActionLabel}
        </Button>

        <Button
          variant="secondary"
          onClick={() => setActionFeedback(meta.secondaryActionFeedback)}
        >
          {meta.secondaryActionLabel}
        </Button>
      </div>

      <div className="acc-form-links">
        {onBackToLogin && (
          <button
            type="button"
            className="acc-text-link"
            onClick={onBackToLogin}
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Intentar con otra cuenta
          </button>
        )}

        {onBackToWelcome && (
          <button
            type="button"
            className="acc-text-link"
            onClick={onBackToWelcome}
          >
            Ir a bienvenida
          </button>
        )}
      </div>
    </Card>
  );
}
