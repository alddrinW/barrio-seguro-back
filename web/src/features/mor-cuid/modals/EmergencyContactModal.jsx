import { Button } from '../../../shared/components/Button.jsx';
import CuidModal from '../components/CuidModal.jsx';

export default function EmergencyContactModal({
  open,
  onClose,
}) {
  return (
    <CuidModal
      open={open}
      title="ECU 911"
      description="Si hay peligro inmediato, llama al 911. Un aviso no reemplaza la llamada."
      onClose={onClose}
    >
      <strong className="mor-cuid-911">911</strong>
      <p>
        No esperes una respuesta de esta pantalla. El botón de emergencia del pie de página tampoco hace una llamada real.
      </p>

      <div className="mor-cuid-dialog-actions">
        <a className="button button--danger" href="tel:911">
          Llamar al 911
        </a>
        <Button variant="secondary" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </CuidModal>
  );
}
