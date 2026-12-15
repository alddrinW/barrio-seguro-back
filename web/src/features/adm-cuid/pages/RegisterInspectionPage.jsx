import { useState } from 'react';

import { Button } from '../../../shared/components/Button.jsx';
import InspectionForm from '../components/InspectionForm.jsx';
import ConfirmInspectionModal from '../modals/ConfirmInspectionModal.jsx';
import { hasErrors, validateInspection } from '../data/adminRules.js';

export default function RegisterInspectionPage({
  requests,
  draft,
  onChange,
  onSave,
  onCancel,
}) {
  const [errors, setErrors] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const current = requests.find((request) => request.id === draft.requestId);

  function handleReview() {
    const nextErrors = validateInspection(draft);
    setErrors(nextErrors);
    if (!hasErrors(nextErrors)) setConfirmOpen(true);
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="mb-2">Registrar inspección</h1>
        <p className="m-0 text-muted">Registra las visitas que te asignaron y mientras tengas permiso.</p>
      </header>

      <section className="rounded-xl border border-line bg-surface p-6">
        <h2>
          {current ? `${current.id} · ${current.status === 'activa' ? 'Activa' : 'Ejemplo'} · ${current.assignee.split(' · ')[0] || 'Sin código'}` : 'Solicitud de ejemplo'}
        </h2>
        <InspectionForm requests={requests} draft={draft} errors={errors} onChange={onChange} />
      </section>

      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={handleReview}>Revisar y registrar</Button>
        <Button variant="secondary" onClick={() => onSave('borrador')}>Guardar borrador</Button>
        <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
      </div>

      <ConfirmInspectionModal
        open={confirmOpen}
        draft={draft}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          onSave('registrada');
        }}
      />
    </div>
  );
}
