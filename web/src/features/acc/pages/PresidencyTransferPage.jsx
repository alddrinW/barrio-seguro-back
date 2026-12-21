import { useState } from 'react';
import { CheckCircle2, Crown, FileText, Info, ShieldCheck, UsersRound } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import {
  MOCK_PRESIDENCY_TRANSFER,
  MOCK_PRESIDENCY_CANDIDATES,
  validatePresidencyTransferDraft,
} from '../data/mockAcc.js';
import TransferPresidencyModal from '../modals/TransferPresidencyModal.jsx';

/** ACC 33 · Traspaso de presidencia en memoria y únicamente para demostración visual. */
export default function PresidencyTransferPage({ initialModalOpen = false }) {
  const [presidency, setPresidency] = useState(MOCK_PRESIDENCY_TRANSFER);
  const [candidateId, setCandidateId] = useState(MOCK_PRESIDENCY_CANDIDATES[0].id);
  const [reason, setReason] = useState(MOCK_PRESIDENCY_TRANSFER.suggestedReason);
  const [errors, setErrors] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(initialModalOpen);
  const [transferNotice, setTransferNotice] = useState('');

  const selectedCandidate = MOCK_PRESIDENCY_CANDIDATES.find(
    (candidate) => candidate.id === candidateId
  );

  function handleOpenModal() {
    const validationErrors = validatePresidencyTransferDraft({ candidateId, reason });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      setIsModalOpen(true);
    }
  }

  function handleTransferConfirmed(transfer) {
    setPresidency((current) => ({
      ...current,
      currentPresident: transfer.newPresident,
      outgoingPresident: transfer.previousPresident,
      currentRoleLabel: 'Presidencia saliente · Directiva',
      transferredAt: transfer.transferredAt,
      history: [transfer, ...current.history],
    }));
    setTransferNotice(
      `EST_03 · El traspaso visual a ${transfer.newPresident.fullName} quedó registrado solo en esta sesión.`
    );
  }

  return (
    <section className="acc-presidency-shell" aria-labelledby="acc-presidency-title">
      <header className="acc-auth-header">
        <span className="text-sm font-bold text-primary">ACC 33 · Traspaso de presidencia</span>
        <h1 id="acc-presidency-title">Continuidad de la presidencia barrial</h1>
        <p>
          Designa un residente verificado del mismo sector. Esta vista es una
          demostración local y no ejecuta ningún cambio institucional real.
        </p>
      </header>

      {transferNotice && (
        <div className="acc-alert acc-alert--success" role="status" aria-live="polite">
          <CheckCircle2 size={20} aria-hidden="true" />
          <p>{transferNotice}</p>
        </div>
      )}

      <div className="acc-presidency-layout">
        <div className="acc-presidency-main">
          <Card className="acc-presidency-current">
            <div className="acc-presidency-card-heading">
              <span className="acc-status-icon acc-status-icon--success" aria-hidden="true">
                <Crown size={24} />
              </span>
              <div>
                <Status tone="success">Cargo vigente</Status>
                <h2>Presidencia actual</h2>
              </div>
            </div>
            <dl className="acc-presidency-definition-list">
              <div><dt>Titular</dt><dd>{presidency.currentPresident.fullName}</dd></div>
              <div><dt>Sector</dt><dd>{presidency.sector}</dd></div>
              <div><dt>Periodo</dt><dd>{presidency.period}</dd></div>
              <div><dt>Estado</dt><dd>{presidency.currentRoleLabel}</dd></div>
            </dl>
          </Card>

          <Card className="acc-presidency-form-card">
            <div className="acc-presidency-card-heading">
              <span className="acc-status-icon acc-status-icon--warning" aria-hidden="true">
                <UsersRound size={24} />
              </span>
              <div>
                <h2>Selecciona a la persona sucesora</h2>
                <p className="text-muted">Solo se muestran residentes ficticios verificados de {presidency.sector}.</p>
              </div>
            </div>

            <label className="acc-field-label" htmlFor="presidency-candidate">Residente candidato</label>
            <select
              id="presidency-candidate"
              className="acc-field-select"
              value={candidateId}
              onChange={(event) => {
                setCandidateId(event.target.value);
                setErrors((current) => ({ ...current, candidateId: undefined }));
              }}
              aria-invalid={Boolean(errors.candidateId)}
            >
              {MOCK_PRESIDENCY_CANDIDATES.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.fullName} · {candidate.unit}
                </option>
              ))}
            </select>
            {errors.candidateId && <p className="acc-field-error">{errors.candidateId}</p>}

            {selectedCandidate && (
              <div className="acc-presidency-candidate" aria-label="Resumen del candidato seleccionado">
                <ShieldCheck size={20} aria-hidden="true" />
                <div>
                  <strong>{selectedCandidate.fullName}</strong>
                  <span>{selectedCandidate.roleLabel} · {selectedCandidate.unit}</span>
                </div>
              </div>
            )}

            <label className="acc-field-label" htmlFor="presidency-reason">Motivo o referencia del acta</label>
            <textarea
              id="presidency-reason"
              className="acc-field-textarea"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setErrors((current) => ({ ...current, reason: undefined }));
              }}
              aria-invalid={Boolean(errors.reason)}
              aria-describedby={errors.reason ? 'presidency-reason-error' : undefined}
            />
            {errors.reason && <p id="presidency-reason-error" className="acc-field-error">{errors.reason}</p>}

            <div className="acc-presidency-conditions">
              <FileText size={20} aria-hidden="true" />
              <div>
                <h3>Condiciones del traspaso</h3>
                <ul>
                  {presidency.conditions.map((condition) => <li key={condition}>{condition}</li>)}
                </ul>
              </div>
            </div>

            <div className="acc-form-actions">
              <Button variant="primary" onClick={handleOpenModal}>
                <Crown size={18} aria-hidden="true" />
                Revisar y confirmar traspaso
              </Button>
            </div>
          </Card>
        </div>

        <aside aria-label="Resumen y estado local del traspaso">
          <Card className="acc-presidency-summary">
            <Info size={22} aria-hidden="true" />
            <h2>Resguardo institucional</h2>
            <p>La confirmación visual conserva un registro local durante esta sesión de demostración.</p>
            <dl className="acc-presidency-definition-list">
              <div><dt>Historial local</dt><dd>{presidency.history.length} registro(s)</dd></div>
              <div><dt>Último movimiento</dt><dd>{presidency.transferredAt || 'Presidencia fundacional activa'}</dd></div>
            </dl>
            <p className="acc-demo-note">No se envía acta, notificación, token ni petición HTTP.</p>
          </Card>
        </aside>
      </div>

      <TransferPresidencyModal
        key={isModalOpen ? 'transfer-modal-open' : 'transfer-modal-closed'}
        isOpen={isModalOpen}
        currentPresident={presidency.currentPresident}
        candidate={selectedCandidate}
        reason={reason}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleTransferConfirmed}
      />
    </section>
  );
}