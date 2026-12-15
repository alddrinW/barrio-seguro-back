import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';

// 43A · Confirmar la aprobación.
export function ApproveRequestDialog({ open, link, onCancel, onConfirm }) {
  return (
    <ConfirmDialog open={open} title="¿Aprobar el vínculo?" confirmLabel="Aprobar vínculo" cancelLabel="Volver" onCancel={onCancel} onConfirm={onConfirm}
      message={`Tu barrio y ${link.neighborhood.name} podrán compartir alertas y escribirse entre presidencias.`} />
  );
}
