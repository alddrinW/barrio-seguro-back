import { Button } from '../../../shared/components/Button.jsx';
import AdminModal from '../components/AdminModal.jsx';

export default function ReviewPermissionModal({ open, record, onClose, onConfirm }) {
  return (
    <AdminModal
      open={open}
      title="Revisar permiso"
      description={record
        ? `${record.id} está pendiente. Confirmarlo solo cambia el ejemplo en pantalla.`
        : 'Este permiso es de ejemplo.'}
      onClose={onClose}
    >
      <div className="flex flex-wrap gap-3">
        <Button onClick={onConfirm}>Marcar permiso válido</Button>
        <Button variant="secondary" onClick={onClose}>Cerrar</Button>
      </div>
    </AdminModal>
  );
}
