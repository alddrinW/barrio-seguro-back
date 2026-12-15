import { useState } from 'react';

import { Button } from '../../../shared/components/Button.jsx';
import { Empty } from '../../../shared/components/Feedback.jsx';
import WatchAssignmentForm from '../components/WatchAssignmentForm.jsx';
import InspectionHistory from '../components/InspectionHistory.jsx';
import AssignWatchModal from '../modals/AssignWatchModal.jsx';
import ReviewWatchModal from '../modals/ReviewWatchModal.jsx';
import { hasErrors, statusLabel, validateAssignment } from '../data/adminRules.js';

export default function AssignWatchPage({
  request,
  inspections,
  onChange,
  onConfirm,
  onReview,
  onBack,
  onInspect,
}) {
  const [errors, setErrors] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [reviewMode, setReviewMode] = useState(null);

  if (!request) {
    return (
      <Empty title="No encontramos esa solicitud">
        <Button onClick={onBack}>Volver a vigilancia</Button>
      </Empty>
    );
  }

  const lines = [
    ...request.history,
    ...inspections
      .filter((item) => item.requestId === request.id)
      .map((item) => item.receipt),
  ];

  function handleConfirm() {
    const nextErrors = validateAssignment(request);
    setErrors(nextErrors);
    if (!hasErrors(nextErrors)) setConfirmOpen(true);
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="mb-2">Asignar y revisar vigilancia</h1>
        <p className="m-0 text-muted">Asigna solo a una persona con permiso vigente.</p>
      </header>

      <section className="rounded-xl border border-line bg-surface p-6">
        <h2>{request.id} · {statusLabel(request.status)}{request.status === 'pendiente' ? ' de asignación' : ''}</h2>
        <WatchAssignmentForm
          draft={request}
          errors={errors}
          onChange={onChange}
        />
        <div className="flex flex-wrap gap-3">
          <Button onClick={handleConfirm}>Confirmar asignación</Button>
          <Button variant="secondary" onClick={() => setReviewMode('correccion')}>Solicitar corrección</Button>
          <Button variant="secondary" onClick={() => setReviewMode('rechazar')}>Rechazar</Button>
          {request.status === 'activa' && (
            <Button variant="secondary" onClick={onInspect}>Registrar inspección</Button>
          )}
        </div>
      </section>

      <section className="mt-4 rounded-xl border border-line bg-surface p-6">
        <h2>Historial autorizado</h2>
        <InspectionHistory lines={lines} />
        <Button variant="secondary" onClick={onBack}>Volver al listado</Button>
      </section>

      <AssignWatchModal
        open={confirmOpen}
        request={request}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          onConfirm();
        }}
      />
      <ReviewWatchModal
        open={reviewMode !== null}
        mode={reviewMode}
        onClose={() => setReviewMode(null)}
        onConfirm={(note) => {
          onReview(reviewMode, note);
          setReviewMode(null);
        }}
      />
    </div>
  );
}
