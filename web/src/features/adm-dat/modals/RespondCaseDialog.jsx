import { useState } from 'react';
import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';
import { TextArea } from '../../../shared/components/TextArea.jsx';
import { validateResponse } from '../data/mockAnalytics.js';

// Respuesta a un caso (solo visual). El backend responde 409 si el caso ya fue respondido.
export function RespondCaseDialog({ open, item, conflict, onCancel, onConfirm }) {
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const confirm = () => {
    const found = validateResponse({ note });
    if (found.note) { setError(found.note); return; }
    setError(''); setNote('');
    onConfirm(note);
  };
  const cancel = () => { setError(''); setNote(''); onCancel(); };
  return (
    <ConfirmDialog open={open} title="Responder el caso" confirmLabel="Registrar respuesta" onCancel={cancel} onConfirm={confirm}
      message={`Expediente ${item.docket}. Tu respuesta queda asociada al caso.`}>
      {conflict && <p role="alert" className="mt-3 rounded-lg border border-danger bg-danger-soft p-3">{conflict}</p>}
      <TextArea label="Nota de respuesta" required rows={3} maxLength={300} value={note} onChange={(event) => setNote(event.target.value)} error={error} />
    </ConfirmDialog>
  );
}
