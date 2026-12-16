import { useEffect, useId, useRef } from 'react';
import { Eye, EyeOff, Lock, X, Check } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { VISIBILITY_OPTIONS } from '../data/mockReports.js';

const VISIBILITY_ICONS = {
  sector: Eye,
  anonimo_vecinos: EyeOff,
  directiva: Lock,
};

/**
 * Modal 11A · Visibilidad del aviso.
 * Usa <dialog> nativo con gestión de foco y cierre controlado con Escape.
 */
export default function VisibilityModal({ open, value, onSelect, onClose }) {
  const dialogRef = useRef(null);
  const headingRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      headingRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleCancel(event) {
    event.preventDefault();
    onClose();
  }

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
            <span className="eyebrow">MOR-REP · 11A</span>
            <h2 ref={headingRef} id={titleId} tabIndex={-1}>
              Visibilidad del aviso
            </h2>
          </div>

          <button
            type="button"
            className="mor-rep-dialog-close"
            aria-label="Cerrar ventana de visibilidad"
            onClick={onClose}
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        <p id={descriptionId} className="muted">
          Elige quién podrá ver este aviso y cómo se mostrará tu nombre en el barrio.
        </p>

        <div className="mor-rep-visibility-list" role="radiogroup" aria-label="Opciones de visibilidad">
          {VISIBILITY_OPTIONS.map((option) => {
            const Icon = VISIBILITY_ICONS[option.id] ?? Eye;
            const selected = value === option.id;

            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`mor-rep-visibility-option ${
                  selected ? 'mor-rep-visibility-option--selected' : ''
                }`}
                onClick={() => onSelect(option.id)}
              >
                <span className="mor-rep-visibility-icon" aria-hidden="true">
                  <Icon size={22} />
                </span>

                <span className="mor-rep-visibility-copy">
                  <span className="mor-rep-visibility-title">
                    <strong>{option.label}</strong>
                    <span className="status">{option.badge}</span>
                  </span>
                  <small>{option.description}</small>
                </span>

                <span className="mor-rep-visibility-check" aria-hidden="true">
                  {selected && <Check size={20} />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mor-rep-dialog-footer">
          <Button variant="primary" onClick={onClose}>
            Aplicar visibilidad
          </Button>
        </div>
      </div>
    </dialog>
  );
}
