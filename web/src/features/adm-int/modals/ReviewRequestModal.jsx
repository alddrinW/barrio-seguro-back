import { Button } from '../../../shared/components/Button.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';

// 43 · Revisar una solicitud recibida. Aprobar y rechazar abren su propia confirmación (43A / 43B).
export function ReviewRequestModal({ open, link, onClose, onApprove, onReject }) {
  return (
    <Modal open={open} onClose={onClose} title="Solicitud de vinculación" description={link.neighborhood.name}
      footer={<><Button variant="secondary" onClick={onClose}>Decidir después</Button><Button variant="danger" onClick={onReject}>Rechazar</Button><Button onClick={onApprove}>Aprobar</Button></>}>
      <dl className="m-0 grid gap-3">
        <div><dt className="font-semibold">Barrio solicitante</dt><dd className="m-0">{link.neighborhood.name} · {link.neighborhood.city}</dd></div>
        <div><dt className="font-semibold">Presidencia</dt><dd className="m-0">{link.neighborhood.president}</dd></div>
        <div><dt className="font-semibold">Su mensaje</dt><dd className="m-0">{link.message ?? 'No dejaron mensaje.'}</dd></div>
      </dl>
    </Modal>
  );
}
