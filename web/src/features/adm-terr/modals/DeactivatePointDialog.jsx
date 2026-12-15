import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';

// 07A · Confirmar desactivación del punto.
export function DeactivatePointDialog({ open, onCancel, onConfirm, pointName, loading }) {
  return (
    <ConfirmDialog
      open={open}
      tone="danger"
      loading={loading}
      title="¿Desactivar este punto?"
      message={`«${pointName}» dejará de verse en el mapa de los vecinos. Podrás activarlo de nuevo cuando quieras.`}
      confirmLabel="Desactivar punto"
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}
