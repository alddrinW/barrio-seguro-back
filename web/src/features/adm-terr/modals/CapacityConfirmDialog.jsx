import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';

// 13A · Confirmar el cambio de capacidad, explicando el efecto si queda por debajo de la ocupación.
export function CapacityConfirmDialog({ open, sector, newCapacity, warning, onCancel, onConfirm }) {
  return (
    <ConfirmDialog
      open={open}
      tone={warning ? 'danger' : 'primary'}
      title="¿Cambiar la capacidad del sector?"
      confirmLabel="Cambiar capacidad"
      onCancel={onCancel}
      onConfirm={onConfirm}
      message={`${sector.name}: de ${sector.capacity} a ${newCapacity} familias.`}
    >
      {warning && <p role="alert" className="mt-3 rounded-lg border border-danger bg-danger-soft p-3">{warning}</p>}
    </ConfirmDialog>
  );
}
