import { Button } from '../../../shared/components/Button.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';
import { StatusBadge } from '../../../shared/components/StatusBadge.jsx';

// 41B · Solicitud pendiente enviada por tu barrio.
export function PendingRequestModal({ open, link, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="Solicitud enviada" description={link.neighborhood.name} footer={<Button variant="secondary" onClick={onClose}>Cerrar</Button>}>
      <p><StatusBadge status={link.status} /></p>
      <p>Esperamos la respuesta de la presidencia de {link.neighborhood.name}. Cuando respondan, verás el cambio aquí.</p>
      {link.message && <><h3>Tu mensaje</h3><p>{link.message}</p></>}
    </Modal>
  );
}
