import { Button } from '../../../shared/components/Button.jsx';
import AdminModal from '../components/AdminModal.jsx';

export default function SupportRequestModal({ open, draft, onClose, onConfirm }) {
  return (
    <AdminModal
      open={open}
      title="Registrar solicitud de apoyo"
      description="Estos datos no se publican y no salen del navegador."
      onClose={onClose}
    >
      {draft && (
        <p className="m-0">{draft.name}. {draft.channel}. {draft.need}</p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button onClick={onConfirm}>Guardar solicitud</Button>
        <Button variant="secondary" onClick={onClose}>Volver</Button>
      </div>
    </AdminModal>
  );
}
