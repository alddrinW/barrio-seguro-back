import { Button } from '../../../shared/components/Button.jsx';
import AdminModal from '../components/AdminModal.jsx';

export default function AuthorizedContactModal({ open, draft, onClose, onConfirm }) {
  return (
    <AdminModal
      open={open}
      title="Añadir contacto autorizado"
      description="La persona solo verá el apoyo dentro del alcance elegido. Este alta no sale de la pantalla."
      onClose={onClose}
    >
      {draft && (
        <p className="m-0">{draft.person} · {draft.scope} · {draft.until}</p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button onClick={onConfirm}>Añadir</Button>
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
      </div>
    </AdminModal>
  );
}
