import { Button } from '../../../shared/components/Button.jsx';
import CuidModal from '../components/CuidModal.jsx';

export default function ReviewHelpModal({
  open,
  draft,
  onClose,
  onConfirm,
  onExampleError,
}) {
  return (
    <CuidModal
      open={open}
      title="Revisar solicitud"
      description="Tu nombre, tu dirección y el motivo no se publican. Este envío no sale del navegador."
      onClose={onClose}
    >
      {draft && (
      <dl className="mor-cuid-summary-list">
        <div>
          <dt>Tipo de ayuda</dt>
          <dd>{draft.typeLabel}</dd>
        </div>
        <div>
          <dt>Contacto seguro</dt>
          <dd>{draft.channelLabel}</dd>
        </div>
        <div>
          <dt>Horario</dt>
          <dd>{draft.schedule}</dd>
        </div>
      </dl>
      )}

      <div className="mor-cuid-dialog-actions">
        <Button onClick={onConfirm}>Enviar solicitud</Button>
        <Button variant="secondary" onClick={onClose}>Volver a editar</Button>
      </div>

      <div className="mor-cuid-callout">
        <p>
          Dato de demostración. Puedes ver el aviso de error sin enviar el ejemplo.
        </p>
        <div className="mor-cuid-actions">
          <Button variant="secondary" onClick={onExampleError}>
            Ver error de envío
          </Button>
        </div>
      </div>
    </CuidModal>
  );
}
