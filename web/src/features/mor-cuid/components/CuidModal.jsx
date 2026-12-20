import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export default function CuidModal({
  open,
  title,
  description,
  onClose,
  children,
  wide = false,
}) {
  const dialogRef = useRef(null);
  const headingRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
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
      className={`mor-cuid-dialog ${wide ? 'mor-cuid-dialog--calendar' : ''}`}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={handleCancel}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="mor-cuid-dialog-content">
        <button
          type="button"
          className="mor-cuid-dialog-close"
          aria-label="Cerrar ventana"
          onClick={onClose}
        >
          <X size={22} aria-hidden="true" />
        </button>

        <h2 ref={headingRef} id={titleId} tabIndex={-1}>
          {title}
        </h2>

        {description && (
          <p id={descriptionId}>{description}</p>
        )}

        {children}
      </div>
    </dialog>
  );
}
