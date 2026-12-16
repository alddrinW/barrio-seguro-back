
import { useEffect, useId, useRef } from 'react';
import {
  Siren,
  Phone,
  X,
  CircleCheck,
} from 'lucide-react';

import { cn } from '../../shared/lib/cn.js';

const actionButton =
  'min-h-[52px] w-full cursor-pointer rounded-lg border border-transparent px-5 py-3 text-base font-semibold';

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
      className="m-auto max-h-[calc(100dvh_-_32px)] w-[min(540px,calc(100%_-_32px))] overflow-y-auto rounded-2xl border border-line bg-surface p-0 text-ink shadow-dialog backdrop:bg-[rgb(15_23_42_/_0.55)]"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={handleCancel}
    >
      <div className="relative flex flex-col gap-4 p-8 max-[600px]:p-6">

        <button
          type="button"
          className="absolute top-4 right-4 grid size-12 cursor-pointer place-items-center rounded-lg bg-transparent text-muted hover:bg-canvas"
          aria-label="Cerrar ventana"
          onClick={onClose}
        >
          <X size={24} aria-hidden="true" />
        </button>

        <div
          className={cn(
            'grid size-18 place-items-center rounded-full bg-danger-soft text-danger',
            completed && 'bg-success-soft text-success',
          )}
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
          className="m-0 text-[26px] leading-[1.3] max-[600px]:text-[22px]"
        >
          {completed
            ? 'Simulación completada'
            : '¿Necesitas ayuda urgente?'}
        </h2>

        {completed ? (
          <>
            <p id={descriptionId} className="m-0 leading-[1.6]">
              No se ha enviado ninguna alerta real
              ni se ha contactado al ECU 911.
            </p>

            <button
              type="button"
              className={cn(actionButton, 'bg-primary text-white hover:brightness-90')}
              onClick={onClose}
            >
              Entendido
            </button>
          </>
        ) : (
          <>
            <p id={descriptionId} className="m-0 leading-[1.6]">
              Si existe peligro inmediato, llama al 911.
            </p>

            <div className="flex items-center gap-4 rounded-[10px] border border-line bg-canvas p-4 [&>svg]:shrink-0 [&>svg]:text-danger">
              <Phone size={26} aria-hidden="true" />

              <div>
                <small className="block text-sm">ECU 911</small>
                <strong className="block text-[28px]">911</strong>
              </div>
            </div>

            <div className="rounded-[10px] bg-primary-soft p-4">
              <strong className="mb-1 block">Modo demostración</strong>

              <p className="m-0 text-[15px] leading-[1.6]">
                No se realizarán llamadas ni se enviarán
                alertas reales.
              </p>
            </div>

            <div className="flex flex-col gap-3">

              <button
                type="button"
                className={cn(actionButton, 'bg-danger text-white hover:brightness-90')}
                onClick={onConfirm}
              >
                Simular registro de emergencia
              </button>

              <button
                type="button"
                className={cn(actionButton, 'border-line bg-surface text-ink hover:bg-canvas')}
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
