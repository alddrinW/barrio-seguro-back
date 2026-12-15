import { Button } from '../../../shared/components/Button.jsx';
import AdminModal from '../components/AdminModal.jsx';

export default function HideContactModal({ open, name, onClose, onConfirm }) {
  return (
    <AdminModal
      open={open}
      title="Confirmar ocultación"
      description={name
        ? `${name} dejará de mostrarse como canal público en este ejemplo.`
        : 'El canal dejará de mostrarse en este ejemplo.'}
      onClose={onClose}
    >
      <div className="flex flex-wrap gap-3">
        <Button variant="danger" onClick={onConfirm}>Ocultar</Button>
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
      </div>
    </AdminModal>
  );
}
