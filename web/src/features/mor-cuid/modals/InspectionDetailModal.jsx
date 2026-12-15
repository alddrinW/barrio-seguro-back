import { Button } from '../../../shared/components/Button.jsx';
import CuidModal from '../components/CuidModal.jsx';

export default function InspectionDetailModal({
  open,
  visit,
  onClose,
}) {
  return (
    <CuidModal
      open={open}
      title="Detalle de visita"
      description="Las notas y las fotos solo se muestran con permiso. Este ejemplo no incluye fotos."
      onClose={onClose}
    >
      {visit && (
        <dl className="mor-cuid-summary-list">
          <div>
            <dt>Fecha</dt>
            <dd>{visit.dateLabel}</dd>
          </div>
          <div>
            <dt>Persona</dt>
            <dd>{visit.author}</dd>
          </div>
          <div>
            <dt>Resumen</dt>
            <dd>{visit.summary}</dd>
          </div>
          <div>
            <dt>Nota</dt>
            <dd>{visit.notes}</dd>
          </div>
        </dl>
      )}

      <div className="mor-cuid-dialog-actions">
        <Button variant="secondary" onClick={onClose}>Cerrar</Button>
      </div>
    </CuidModal>
  );
}
