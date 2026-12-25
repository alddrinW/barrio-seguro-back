import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { IconButton } from './IconButton.jsx';
import { cn } from '../lib/cn.js';

const sizes = { sm: 'max-w-[440px]', md: 'max-w-[540px]', lg: 'max-w-[720px]' };

// Modal sobre <dialog> nativo: atrapa el foco, cierra con Esc y devuelve el foco a quien lo abrió.
// El foco inicial va al título (o a `initialFocusRef`). `dismissible=false` evita cerrar al pulsar fuera.
export function Modal({ open, onClose, title, description, size = 'md', dismissible = true, initialFocusRef, footer, children }) {
  const dialogRef = useRef(null);
  const titleRef = useRef(null);
  const closedByCode = useRef(false);
  const id = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (open && !dialog.open) {
      dialog.showModal();
      (initialFocusRef?.current || titleRef.current)?.focus();
    }
    if (!open && dialog.open) {
      // El evento `close` de un cierre hecho por código no debe avisar al padre (rompería el paso entre modales).
      closedByCode.current = true;
      dialog.close();
    }
    return undefined;
  }, [open, initialFocusRef]);

  useEffect(() => {
    const dialog = dialogRef.current;
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-desc` : undefined}
      onClose={() => {
        if (closedByCode.current) { closedByCode.current = false; return; }
        onClose?.();
      }}
      onCancel={(event) => { if (!dismissible) event.preventDefault(); }}
      onClick={(event) => { if (dismissible && event.target === dialogRef.current) onClose?.(); }}
      className={cn('m-auto w-[calc(100%-2rem)] rounded-xl border-0 bg-surface p-0 text-ink shadow-dialog backdrop:bg-ink/50', sizes[size])}
    >
      {open && (
        <div className="grid max-h-[calc(100dvh-2rem)] grid-rows-[auto_1fr_auto]">
          <header className="flex items-start justify-between gap-3 border-b border-line p-4">
            <div>
              <h2 id={`${id}-title`} ref={titleRef} tabIndex={-1} className="m-0">{title}</h2>
              {description && <p id={`${id}-desc`} className="mt-1 text-muted">{description}</p>}
            </div>
            <IconButton label="Cerrar" icon={X} onClick={() => onClose?.()} />
          </header>
          <div className="overflow-y-auto p-4">{children}</div>
          {footer && <footer className="flex flex-wrap justify-end gap-3 border-t border-line p-4">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}
