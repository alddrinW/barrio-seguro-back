import { useState } from 'react';
import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';
import { TextArea } from '../../../shared/components/TextArea.jsx';

// 12B · Confirmar baja de un residente, con motivo obligatorio.
export function RemoveResidentDialog({ open, onCancel, onConfirm, resident }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const confirm = () => {
    if (reason.trim().length < 5) { setError('Cuéntanos el motivo (mínimo 5 caracteres).'); return; }
    setReason(''); setError('');
    onConfirm(reason);
  };
  const cancel = () => { setReason(''); setError(''); onCancel(); };
  return (
    <ConfirmDialog open={open} tone="danger" title="¿Dar de baja a este residente?" confirmLabel="Dar de baja" onCancel={cancel} onConfirm={confirm}
      message={`${resident.name} dejará de aparecer en la ficha de la familia. En esta fase no se elimina nada real.`}>
      <TextArea label="Motivo de la baja" required rows={3} maxLength={200} value={reason} onChange={(event) => setReason(event.target.value)} error={error} />
    </ConfirmDialog>
  );
}
