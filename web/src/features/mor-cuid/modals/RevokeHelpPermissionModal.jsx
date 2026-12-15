import { Button } from '../../../shared/components/Button.jsx';
import CuidModal from '../components/CuidModal.jsx';

export default function RevokeHelpPermissionModal({
  open,
  onClose,
  onConfirm,
}) {
  return (
    <CuidModal
      open={open}
      title="Retirar permiso"
      description="La persona asignada ya no debería leer esta solicitud. En esta fase el cambio solo se ve en tu pantalla."
      onClose={onClose}
    >
      <div className="mor-cuid-dialog-actions">
        <Button variant="danger" onClick={onConfirm}>
          Retirar permiso
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </CuidModal>
  );
}
