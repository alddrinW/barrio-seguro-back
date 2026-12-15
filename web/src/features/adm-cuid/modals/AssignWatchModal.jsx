import { Button } from '../../../shared/components/Button.jsx';
import AdminModal from '../components/AdminModal.jsx';

export default function AssignWatchModal({ open, request, onClose, onConfirm }) {
  return (
    <AdminModal
      open={open}
      title="Confirmar asignación"
      description={request
        ? `${request.id} quedará asignada en esta pantalla. La vigilancia de ejemplo no empieza fuera del navegador.`
        : 'La asignación solo cambia este ejemplo.'}
      onClose={onClose}
    >
      <div className="flex flex-wrap gap-3">
        <Button onClick={onConfirm}>Confirmar asignación</Button>
        <Button variant="secondary" onClick={onClose}>Volver</Button>
      </div>
    </AdminModal>
  );
}
