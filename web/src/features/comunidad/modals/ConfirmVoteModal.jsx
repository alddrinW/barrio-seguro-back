import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';

// 44A · Confirmar voto (usa el diálogo compartido del UI Kit).
export function ConfirmVoteModal({ open, onCancel, onConfirm, optionLabel }) {
  return (
    <ConfirmDialog
      open={open}
      onCancel={onCancel}
      onConfirm={onConfirm}
      title="Confirmar voto"
      message={`Elegiste «${optionLabel}». Solo puedes votar una vez en esta consulta.`}
      confirmLabel="Confirmar mi voto"
      cancelLabel="Cancelar"
    />
  );
}
