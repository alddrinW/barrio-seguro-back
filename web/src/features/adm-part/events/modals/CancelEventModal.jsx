import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';

import { Button } from '../../../../shared/components/Button.jsx';
import { Modal } from '../../../../shared/components/Modal.jsx';
import { TextArea } from '../../../../shared/components/TextArea.jsx';
import { useToast } from '../../../../shared/components/toastContext.js';

// 19B · Cancelar evento. Exige un motivo y avisa cuántas personas inscritas serán notificadas.
export function CancelEventModal({ open, onClose, event }) {
  const toast = useToast();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const submit = (submitEvent) => {
    submitEvent.preventDefault();
    if (!reason.trim()) {
      setError('Escribe el motivo de cancelación.');
      return;
    }
    setError('');
    toast.show({ tone: 'success', title: 'Evento cancelado (simulación)', message: 'Entorno visual: no se notificó a nadie.' });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cancelar evento"
      footer={(
        <>
          <Button variant="secondary" onClick={onClose}>Volver</Button>
          <Button variant="danger" type="submit" form="cancel-event-form">Confirmar cancelación</Button>
        </>
      )}
    >
      <div role="note" className="mb-4 flex gap-3 rounded-lg border border-warning-border bg-warning-soft p-3 text-warning-text">
        <AlertTriangle size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
        <div>
          <strong>Se cancelará la actividad</strong>
          <p className="m-0">
            Hay {event.enrolled} personas inscritas; deberán recibir la notificación correspondiente.
          </p>
        </div>
      </div>

      <form id="cancel-event-form" onSubmit={submit} noValidate>
        <TextArea
          label="Motivo"
          required
          rows={3}
          placeholder="Escribe el motivo de cancelación"
          value={reason}
          onChange={(changeEvent) => setReason(changeEvent.target.value)}
          error={error}
        />
      </form>
    </Modal>
  );
}
