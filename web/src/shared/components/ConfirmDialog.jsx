import { useRef } from 'react';
import { Info } from 'lucide-react';
import { Button } from './Button.jsx';
import { Modal } from './Modal.jsx';

// Confirmación de una acción. En tono "danger" el foco inicial va a Cancelar (la opción segura).
// `demo` avisa que en esta fase la acción es simulada.
export function ConfirmDialog({
  open, onConfirm, onCancel, title, message, children,
  confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', tone = 'primary', loading = false, demo = true,
}) {
  const cancelRef = useRef(null);
  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onCancel}
      dismissible={!loading}
      size="sm"
      title={title}
      initialFocusRef={tone === 'danger' ? cancelRef : undefined}
      footer={(
        <>
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="min-h-12 cursor-pointer rounded-lg border border-line bg-white px-[18px] font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-55"
          >
            {cancelLabel}
          </button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} disabled={loading} aria-busy={loading || undefined}>
            {loading ? 'Procesando…' : confirmLabel}
          </Button>
        </>
      )}
    >
      {message && <p>{message}</p>}
      {children}
      {demo && (
        <p className="mt-3 flex items-start gap-2 rounded-lg bg-primary-soft p-3 text-sm">
          <Info size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
          Entorno visual: esta acción es simulada y no guarda cambios reales.
        </p>
      )}
    </Modal>
  );
}
