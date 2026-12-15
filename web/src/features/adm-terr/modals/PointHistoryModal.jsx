import { Button } from '../../../shared/components/Button.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';
import { Timeline } from '../../../shared/components/Timeline.jsx';
import { pointHistory } from '../data/mockPublicPoints.js';

// 07B · Historial de verificación (eventos ficticios).
export function PointHistoryModal({ open, onClose, pointName }) {
  return (
    <Modal open={open} onClose={onClose} title="Historial de verificación" description={pointName} footer={<Button variant="secondary" onClick={onClose}>Cerrar</Button>}>
      <Timeline label={`Historial de ${pointName ?? 'el punto'}`} items={pointHistory} />
    </Modal>
  );
}
