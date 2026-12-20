import { Button } from '../../../shared/components/Button.jsx';
import CuidModal from '../components/CuidModal.jsx';

export default function RevokeAccessModal({
  open,
  person,
  onClose,
  onConfirm,
}) {
  return (
    <CuidModal
      open={open}
      title="Retirar acceso"
      description={
        person
          ? `${person.name} dejará de ver esta vigilancia en la pantalla. Este ejemplo no avisa a nadie.`
          : 'Esta acción solo cambia el ejemplo en pantalla.'
      }
      onClose={onClose}
    >
      <div className="mor-cuid-dialog-actions">
        <Button variant="danger" onClick={onConfirm}>
          Retirar acceso
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </CuidModal>
  );
}
