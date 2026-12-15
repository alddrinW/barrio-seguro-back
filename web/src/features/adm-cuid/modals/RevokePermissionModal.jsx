import { Button } from '../../../shared/components/Button.jsx';
import AdminModal from '../components/AdminModal.jsx';

export default function RevokePermissionModal({ open, contact, onClose, onConfirm }) {
  return (
    <AdminModal
      open={open}
      title="Retirar permiso"
      description={contact
        ? `${contact.name} dejará de figurar como vigente en este ejemplo. No se envía ningún aviso.`
        : 'El permiso solo cambia en esta pantalla.'}
      onClose={onClose}
    >
      <div className="flex flex-wrap gap-3">
        <Button variant="danger" onClick={onConfirm}>Retirar permiso</Button>
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
      </div>
    </AdminModal>
  );
}
