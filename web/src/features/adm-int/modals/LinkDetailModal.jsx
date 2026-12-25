import { Button } from '../../../shared/components/Button.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';
import { StatusBadge } from '../../../shared/components/StatusBadge.jsx';

// 41A · Detalle de un vínculo activo.
export function LinkDetailModal({ open, link, onClose, onCancelLink }) {
  return (
    <Modal open={open} onClose={onClose} title={link.neighborhood.name} description={`${link.neighborhood.city} · ${link.neighborhood.president}`}
      footer={<><Button variant="secondary" onClick={onClose}>Cerrar</Button>{link.status === 'activo' && <Button variant="danger" onClick={onCancelLink}>Cancelar vínculo</Button>}</>}>
      <dl className="m-0 grid gap-3">
        <div><dt className="font-semibold">Estado</dt><dd className="m-0"><StatusBadge status={link.status} /></dd></div>
        {link.since && <div><dt className="font-semibold">Vinculados desde</dt><dd className="m-0">{link.since}</dd></div>}
        <div><dt className="font-semibold">Qué comparten</dt><dd className="m-0">Alertas aprobadas por ambas presidencias y mensajes entre ellas.</dd></div>
      </dl>
    </Modal>
  );
}
