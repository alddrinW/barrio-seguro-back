import { Button } from '../../../shared/components/Button.jsx';
import AdminModal from '../components/AdminModal.jsx';

export default function PublishContactModal({ open, name, onClose, onConfirm }) {
  return (
    <AdminModal
      open={open}
      title="Confirmar publicación"
      description={name
        ? `${name} quedará visible según la audiencia elegida. En esta fase no se publica fuera de la pantalla.`
        : 'Esta ficha quedará visible solo en este ejemplo.'}
      onClose={onClose}
    >
      <div className="flex flex-wrap gap-3">
        <Button onClick={onConfirm}>Publicar</Button>
        <Button variant="secondary" onClick={onClose}>Volver</Button>
      </div>
    </AdminModal>
  );
}
