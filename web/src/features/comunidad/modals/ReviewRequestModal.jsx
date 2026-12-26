import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';

// 46A · Revisar solicitud (usa el diálogo compartido del UI Kit).
export function ReviewRequestModal({ open, onClose, onConfirm }) {
  return (
    <ConfirmDialog
      open={open}
      onCancel={onClose}
      onConfirm={onConfirm}
      title="Revisar propuesta"
      message="Revisa el título, descripción, ubicación y evidencias antes de publicar. Otros vecinos podrán respaldarla."
      confirmLabel="Publicar propuesta"
      cancelLabel="Cancelar"
    />
  );
}
