import { useEffect, useId, useRef } from 'react';
import { CircleCheck, ClipboardCheck, X, ArrowLeft, Send } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import {
  getCategoryById,
  getUrgencyById,
  getVisibilityById,
} from '../data/mockReports.js';

/**
 * Modal que cubre los estados:
 * - 12 · Revisar aviso (antes de confirmar)
 * - 13 · Aviso recibido (confirmación visual con folio ficticio)
 */
export default function ReviewReportModal({
  step,
  form,
  attachments,
  submission,
  isSubmitting,
  onConfirm,
  onClose,
  onCreateAnother,
}) {
  const dialogRef = useRef(null);
  const headingRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  const isOpen = step === 'review' || step === 'submitted';
  const isSubmitted = step === 'submitted' && submission;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      headingRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, step]);

  function handleCancel(event) {
    event.preventDefault();
    if (!isSubmitting) {
      onClose();
    }
  }

  const category = getCategoryById(form.categoryId);
  const urgency = getUrgencyById(form.urgencyId);
  const visibility = getVisibilityById(form.visibilityId);

  return (
    <dialog
      ref={dialogRef}
      className="mor-rep-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={handleCancel}
    >
      <div className="mor-rep-dialog-content">
        <div className="mor-rep-dialog-header">
          <div>
            <span className="eyebrow">
              {isSubmitted ? 'MOR-REP · 13' : 'MOR-REP · 12'}
            </span>
            <h2 ref={headingRef} id={titleId} tabIndex={-1}>
              {isSubmitted ? 'Aviso recibido (simulación)' : 'Revisar aviso antes de enviar'}
            </h2>
          </div>

          <button
            type="button"
            className="mor-rep-dialog-close"
            aria-label="Cerrar ventana"
            disabled={isSubmitting}
            onClick={onClose}
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="mor-rep-submitted">
            <div className="mor-rep-submitted-badge" aria-hidden="true">
              <CircleCheck size={36} />
            </div>

            <p id={descriptionId}>
              Tu aviso fue registrado en modo de demostración visual. No se envió información
              a ningún servidor real.
            </p>

            <dl className="mor-rep-summary-list">
              <div>
                <dt>Código de seguimiento</dt>
                <dd>
                  <strong>{submission.folio}</strong>
                </dd>
              </div>
              <div>
                <dt>Estado inicial</dt>
                <dd>
                  <Status tone="success">{submission.statusLabel}</Status>
                </dd>
              </div>
              <div>
                <dt>Título</dt>
                <dd>{submission.title}</dd>
              </div>
              <div>
                <dt>Categoría y urgencia</dt>
                <dd>
                  {submission.categoryLabel} · {submission.urgencyLabel}
                </dd>
              </div>
              <div>
                <dt>Visibilidad</dt>
                <dd>{submission.visibilityLabel}</dd>
              </div>
              <div>
                <dt>Evidencias adjuntas</dt>
                <dd>{submission.evidenceCount} archivo(s)</dd>
              </div>
            </dl>

            <div className="mor-rep-dialog-actions">
              <Button variant="primary" onClick={onCreateAnother}>
                Crear otro aviso
              </Button>
              <Button variant="secondary" onClick={onClose}>
                Volver al formulario
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p id={descriptionId} className="muted">
              Verifica que los datos estén claros antes de confirmar el registro simulado.
            </p>

            <div className="mor-rep-review-banner">
              <ClipboardCheck size={20} aria-hidden="true" />
              <span>Revisión previa (fase visual sin envío al backend).</span>
            </div>

            <dl className="mor-rep-summary-list">
              <div>
                <dt>Título</dt>
                <dd>{form.title.trim()}</dd>
              </div>
              <div>
                <dt>Categoría</dt>
                <dd>{category?.label ?? 'No seleccionada'}</dd>
              </div>
              <div>
                <dt>Urgencia</dt>
                <dd>
                  <Status tone={urgency?.tone ?? 'neutral'}>
                    {urgency?.label ?? 'Informativo'}
                  </Status>
                </dd>
              </div>
              <div>
                <dt>Ubicación referencial</dt>
                <dd>{form.location.trim()}</dd>
              </div>
              <div>
                <dt>Descripción</dt>
                <dd>{form.description.trim()}</dd>
              </div>
              <div>
                <dt>Visibilidad (11A)</dt>
                <dd>{visibility.label}</dd>
              </div>
              <div>
                <dt>Evidencias (11B)</dt>
                <dd>
                  {attachments.length === 0
                    ? 'Sin archivos adjuntos'
                    : `${attachments.length} archivo(s): ${attachments
                        .map((item) => item.name)
                        .join(', ')}`}
                </dd>
              </div>
            </dl>

            <div className="mor-rep-dialog-actions">
              <Button variant="secondary" disabled={isSubmitting} onClick={onClose}>
                <ArrowLeft size={18} aria-hidden="true" />
                Volver a editar
              </Button>
              <Button variant="primary" disabled={isSubmitting} onClick={onConfirm}>
                <Send size={18} aria-hidden="true" />
                {isSubmitting ? 'Registrando simulación…' : 'Confirmar y enviar aviso'}
              </Button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
