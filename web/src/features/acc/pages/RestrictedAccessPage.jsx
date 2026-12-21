import { ArrowLeft, LockKeyhole, ShieldAlert } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { MOCK_RESTRICTED_ACCESS } from '../data/mockAcc.js';

/** ACC 31 · Respuesta visual para permisos insuficientes, sin autorización real. */
export default function RestrictedAccessPage({ onBack }) {
  const restriction = MOCK_RESTRICTED_ACCESS;

  return (
    <section className="acc-restricted-shell" aria-labelledby="acc-restricted-title">
      <Card className="acc-restricted-card">
        <span className="acc-status-icon acc-status-icon--danger" aria-hidden="true">
          <LockKeyhole size={28} />
        </span>
        <div className="acc-restricted-heading">
          <Status tone="danger">ACC 31 · Acceso restringido</Status>
          <h1 id="acc-restricted-title">No tienes permiso para ver esta sección</h1>
          <p>
            Tu cuenta puede continuar usando las funciones disponibles para tu rol,
            pero esta gestión requiere autorización institucional.
          </p>
        </div>

        <div className="acc-restricted-details">
          <div>
            <span>Tu rol actual</span>
            <strong>{restriction.currentRole}</strong>
          </div>
          <div>
            <span>Permiso requerido</span>
            <strong>{restriction.requiredRole}</strong>
          </div>
        </div>

        <div className="acc-alert acc-alert--error" role="note">
          <ShieldAlert size={20} aria-hidden="true" />
          <p>
            <strong>Motivo:</strong> {restriction.reason}
          </p>
        </div>

        <div className="acc-restricted-suggestion">
          <h2>Acción sugerida</h2>
          <p>{restriction.suggestedAction}</p>
        </div>

        <div className="acc-status-actions">
          <Button variant="primary" onClick={onBack}>
            <ArrowLeft size={18} aria-hidden="true" />
            Volver al catálogo ACC
          </Button>
        </div>

        <p className="acc-demo-note">
          Esta respuesta representa una restricción visual con datos ficticios; no
          consulta permisos, roles ni sesiones reales.
        </p>
      </Card>
    </section>
  );
}