import { useState } from 'react';

import { Button } from '../../../../shared/components/Button.jsx';
import { Modal } from '../../../../shared/components/Modal.jsx';
import { TextArea } from '../../../../shared/components/TextArea.jsx';
import { useToast } from '../../../../shared/components/toastContext.js';
import { EventStatusSelector } from '../components/EventStatusSelector.jsx';
import { getNextStatuses } from '../data/mockAdminEvents.js';

// 19A · Cambiar estado del evento. La cancelación tiene su propio modal (19B).
export function ChangeEventStatusModal({ open, onClose, event }) {
  const toast = useToast();
  const available = getNextStatuses(event.status);
  const [status, setStatus] = useState(available[0] ?? '');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState({});

  const submit = (submitEvent) => {
    submitEvent.preventDefault();
    const found = {};
    if (!status) found.status = 'Selecciona un estado.';
    if (!reason.trim()) found.reason = 'Escribe el motivo.';
    setErrors(found);
    if (Object.keys(found).length) return;
    toast.show({ tone: 'success', title: 'Estado actualizado (simulación)', message: 'Entorno visual: no se guardó nada real.' });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cambiar estado del evento"
      footer={
        available.length ? (
          <>
            <Button variant="secondary" onClick={onClose}>Cancelar</Button>
            <Button type="submit" form="change-event-status-form">Confirmar estado</Button>
          </>
        ) : (
          <Button variant="secondary" onClick={onClose}>Cerrar</Button>
        )
      }
    >
      {available.length ? (
        <form id="change-event-status-form" onSubmit={submit} noValidate>
          <EventStatusSelector currentStatus={event.status} value={status} onChange={setStatus} error={errors.status} />
          <TextArea
            label="Motivo"
            required
            rows={3}
            placeholder="Escribe el motivo"
            value={reason}
            onChange={(changeEvent) => setReason(changeEvent.target.value)}
            error={errors.reason}
          />
        </form>
      ) : (
        <p className="m-0">Este evento ya no admite cambios de estado.</p>
      )}
    </Modal>
  );
}
