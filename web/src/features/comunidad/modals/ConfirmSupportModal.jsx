import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';

// 47A · Confirmar apoyo (usa el diálogo compartido del UI Kit).
export function ConfirmSupportModal({ open, onClose, onConfirm, topic }) {
  return (
    <ConfirmDialog
      open={open}
      onCancel={onClose}
      onConfirm={onConfirm}
      title="Apoyar solicitud"
      message={`Tu apoyo cuenta una sola vez para la solicitud de ${topic}.`}
      confirmLabel="Confirmar apoyo"
      cancelLabel="Cancelar"
    />
  );
}
