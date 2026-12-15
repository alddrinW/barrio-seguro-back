import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

import '../styles/adm-cuid.css';

export default function AdminModal({
  open,
  title,
  description,
  onClose,
  children,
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

  return (
    <dialog
      ref={dialogRef}
      className="adm-cuid-dialog"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="relative grid gap-4 p-8">
        <button
          type="button"
          className="absolute top-4 right-4 grid size-12 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-muted"
          aria-label="Cerrar ventana"
          onClick={onClose}
        >
          <X size={22} aria-hidden="true" />
        </button>

        <h2 ref={headingRef} id={titleId} tabIndex={-1} className="m-0 pr-10 text-[26px] leading-snug">
          {title}
        </h2>

        {description && (
          <p id={descriptionId} className="m-0">{description}</p>
        )}

        {children}
      </div>
    </dialog>
  );
}
