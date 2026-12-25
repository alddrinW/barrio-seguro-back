import { ConfirmDialog } from '../../../../shared/components/ConfirmDialog.jsx';

// 17B · Revisar publicación (mode="create") y 18A · Confirmar cambios (mode="edit").
export function ReviewEventModal({ open, onClose, onConfirm, mode = 'create' }) {
  const isEdit = mode === 'edit';

  return (
    <ConfirmDialog
      open={open}
      onCancel={onClose}
      onConfirm={onConfirm}
      title={isEdit ? 'Guardar cambios' : 'Revisar publicación'}
      message={
        isEdit
          ? 'Se registrará el motivo del cambio. Los inscritos deberán ser informados según el flujo de notificaciones.'
          : 'Verifica el lugar, fechas, cupo, descripción y visibilidad antes de publicar.'
      }
      confirmLabel={isEdit ? 'Guardar cambios' : 'Publicar evento'}
    />
  );
}
