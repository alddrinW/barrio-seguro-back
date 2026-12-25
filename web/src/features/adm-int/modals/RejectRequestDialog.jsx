import { useState } from 'react';
import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';
import { TextArea } from '../../../shared/components/TextArea.jsx';
import { validateRejection } from '../data/mockNeighborhoods.js';

// 43B · Confirmar el rechazo, con motivo.
export function RejectRequestDialog({ open, link, onCancel, onConfirm }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const confirm = () => {
    const found = validateRejection({ reason });
    if (found.reason) { setError(found.reason); return; }
    setReason(''); setError('');
    onConfirm(reason);
  };
  const cancel = () => { setReason(''); setError(''); onCancel(); };
  return (
    <ConfirmDialog open={open} tone="danger" title="¿Rechazar la solicitud?" confirmLabel="Rechazar solicitud" cancelLabel="Volver" onCancel={cancel} onConfirm={confirm}
      message={`${link.neighborhood.name} verá que no aceptaste el vínculo.`}>
      <TextArea label="Motivo" required rows={3} maxLength={200} value={reason} onChange={(event) => setReason(event.target.value)} error={error} />
    </ConfirmDialog>
  );
}
