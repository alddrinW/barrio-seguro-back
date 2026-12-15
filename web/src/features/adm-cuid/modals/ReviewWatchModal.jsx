import { useState } from 'react';

import { Button } from '../../../shared/components/Button.jsx';
import AdminModal from '../components/AdminModal.jsx';

export default function ReviewWatchModal({ open, mode, onClose, onConfirm }) {
  const [note, setNote] = useState('');
  const rejecting = mode === 'rechazar';

  function close() {
    setNote('');
    onClose();
  }

  return (
    <AdminModal
      open={open}
      title={rejecting ? 'Rechazar solicitud' : 'Solicitar corrección'}
      description={rejecting
        ? 'La solicitud de ejemplo quedará rechazada en esta pantalla. No se avisa a nadie.'
        : 'Escribe qué debe corregirse. El mensaje no sale de esta pantalla.'}
      onClose={close}
    >
      <label className="grid gap-2 font-semibold" htmlFor="review-note">
        Nota
        <textarea
          id="review-note"
          className="min-h-24 rounded-lg border border-field px-3 py-2.5 font-normal"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </label>
      <div className="flex flex-wrap gap-3">
        <Button
          variant={rejecting ? 'danger' : 'primary'}
          onClick={() => {
            onConfirm(note.trim());
            setNote('');
          }}
        >
          {rejecting ? 'Rechazar' : 'Solicitar corrección'}
        </Button>
        <Button variant="secondary" onClick={close}>Cancelar</Button>
      </div>
    </AdminModal>
  );
}
