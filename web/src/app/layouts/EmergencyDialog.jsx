
import { useEffect, useId, useRef } from 'react';
import {
  Siren,
  Phone,
  X,
  CircleCheck,
} from 'lucide-react';

import './emergency-dialog.css';

export default function EmergencyDialog({
  step,
  onConfirm,
  onClose,
}) {
  const dialogRef = useRef(null);
  const headingRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  const completed = step === 'completed';

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (step !== null) {
      if (!dialog.open) {
        dialog.showModal();
      }

      headingRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [step]);

  function handleCancel(event) {
    event.preventDefault();
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className="emergency-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={handleCancel}
    >
      <div className="emergency-dialog-content">

        <button
          type="button"
          className="emergency-dialog-close"
          aria-label="Cerrar ventana"
          onClick={onClose}
        >
          <X size={24} aria-hidden="true" />
        </button>

        <div
          className={`emergency-dialog-icon ${
            completed
              ? 'emergency-dialog-icon--success'
              : ''
          }`}
        >
          {completed ? (
            <CircleCheck size={36} aria-hidden="true" />
          ) : (
            <Siren size={36} aria-hidden="true" />
          )}
        </div>

        <h2
          ref={headingRef}
          id={titleId}
          tabIndex={-1}
        >
          {completed
            ? 'Simulación completada'
            : '¿Necesitas ayuda urgente?'}
        </h2>

        {completed ? (
          <>
            <p id={descriptionId}>
              No se ha enviado ninguna alerta real
              ni se ha contactado al ECU 911.
            </p>

            <button
              type="button"
              className="emergency-dialog-primary"
              onClick={onClose}
            >
              Entendido
            </button>
          </>
        ) : (
          <>
            <p id={descriptionId}>
              Si existe peligro inmediato, llama al 911.
            </p>

            <div className="emergency-dialog-contact">
              <Phone size={26} aria-hidden="true" />

              <div>
                <small>ECU 911</small>
                <strong>911</strong>
              </div>
            </div>

            <div className="emergency-dialog-notice">
              <strong>Modo demostración</strong>

              <p>
                No se realizarán llamadas ni se enviarán
                alertas reales.
              </p>
            </div>

            <div className="emergency-dialog-actions">

              <button
                type="button"
                className="emergency-dialog-confirm"
                onClick={onConfirm}
              >
                Simular registro de emergencia
              </button>

              <button
                type="button"
                className="emergency-dialog-cancel"
                onClick={onClose}
              >
                Cancelar
              </button>

            </div>
          </>
        )}

      </div>
    </dialog>
  );
}
