import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';

// 41C · Confirmar cancelación del vínculo.
export function CancelLinkDialog({ open, link, onCancel, onConfirm }) {
  return (
    <ConfirmDialog open={open} tone="danger" title="¿Cancelar el vínculo?" confirmLabel="Cancelar vínculo" cancelLabel="Mantener vínculo" onCancel={onCancel} onConfirm={onConfirm}
      message={`Se cortará el chat y el envío de alertas con ${link.neighborhood.name}. Podrán solicitar un nuevo vínculo más adelante.`} />
  );
}
