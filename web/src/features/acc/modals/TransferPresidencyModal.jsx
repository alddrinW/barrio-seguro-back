import { useEffect, useState } from 'react';
import { CheckCircle2, Crown, ShieldAlert, X } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { confirmMockPresidencyTransfer } from '../data/mockAcc.js';

/** Modal EST_03 de doble confirmación, acotado a estado local de la sesión. */
export default function TransferPresidencyModal({
  isOpen,
  currentPresident,
  candidate,
  reason,
  onClose,
  onConfirm,
}) {
  const [confirmationAccepted, setConfirmationAccepted] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  function handleConfirm() {
    const transferResult = confirmMockPresidencyTransfer({
      currentPresident,
      candidate,
      reason,
      confirmationAccepted,
    });

    if (!transferResult.ok) {
      setError(transferResult.message);
      return;
    }

    onConfirm(transferResult.transfer);
    setResult(transferResult);
    setError('');
  }

  return (
    <div className="acc-modal-overlay" onMouseDown={onClose} role="presentation">
      <Card
        className="acc-modal-dialog acc-transfer-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="transfer-presidency-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="acc-modal-dialog__header">
          <div>
            <span className="text-sm font-bold text-primary">EST_03 · Confirmación institucional</span>
            <h2 id="transfer-presidency-modal-title">
              {result ? 'Traspaso registrado localmente' : 'Confirmar traspaso de presidencia'}
            </h2>
          </div>
          <button type="button" className="acc-modal-close" onClick={onClose} aria-label="Cerrar modal">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {result ? (
          <div className="acc-transfer-result" role="status" aria-live="polite">
            <span className="acc-status-icon acc-status-icon--success" aria-hidden="true"><CheckCircle2 size={26} /></span>
            <div>
              <Status tone="success">EST_03 · Confirmado</Status>
              <p>{result.message}</p>
              <p className="text-muted">El historial y los roles mostrados se actualizaron solo en la memoria de esta pantalla.</p>
            </div>
            <Button variant="primary" onClick={onClose}>Cerrar</Button>
          </div>
        ) : (
          <>
            <div className="acc-transfer-summary">
              <Crown size={22} aria-hidden="true" />
              <div>
                <span>Presidencia saliente</span>
                <strong>{currentPresident?.fullName || 'No disponible'}</strong>
              </div>
              <div className="acc-transfer-summary__arrow" aria-hidden="true">→</div>
              <div>
                <span>Nueva presidencia</span>
                <strong>{candidate?.fullName || 'No disponible'}</strong>
              </div>
            </div>

            <div className="acc-transfer-reason">
              <strong>Motivo / acta local</strong>
              <p>{reason}</p>
            </div>

            <div className="acc-checkbox-field">
              <label className="acc-checkbox-label" htmlFor="transfer-confirmation">
                <input
                  id="transfer-confirmation"
                  type="checkbox"
                  checked={confirmationAccepted}
                  onChange={(event) => {
                    setConfirmationAccepted(event.target.checked);
                    setError('');
                  }}
                />
                <span>
                  Confirmo que revisé a la persona sucesora y entiendo que el traspaso es una simulación visual local.
                </span>
              </label>
            </div>

            {error && (
              <div className="acc-alert acc-alert--error" role="alert">
                <ShieldAlert size={20} aria-hidden="true" />
                <p>{error}</p>
              </div>
            )}

            <div className="acc-modal-dialog__actions">
              <Button variant="secondary" onClick={onClose}>Cancelar</Button>
              <Button variant="primary" onClick={handleConfirm}>
                <CheckCircle2 size={18} aria-hidden="true" />
                Confirmar traspaso visual
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}