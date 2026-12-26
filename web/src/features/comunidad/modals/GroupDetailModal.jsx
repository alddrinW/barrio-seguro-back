import { Users } from 'lucide-react';

import { Button } from '../../../shared/components/Button.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { memberLabel, mockGroups } from '../data/mockGroups.js';

// 41A · Detalle de grupo. Un grupo reservado no muestra integrantes y no admite solicitudes.
// El modal queda siempre montado y se abre con `open`; mientras está cerrado usa un grupo de relleno.
export function GroupDetailModal({ open, onClose, group }) {
  const toast = useToast();
  const shown = group ?? mockGroups[0];

  function requestToJoin() {
    toast.show({
      tone: 'success',
      title: 'Solicitud enviada (simulación)',
      message: 'Entorno visual: no se envió nada real.',
    });
    onClose();
  }

  return (
    <Modal
      open={open && Boolean(group)}
      onClose={onClose}
      title="Grupo comunitario"
      footer={(
        <>
          <Button variant="secondary" onClick={onClose}>Cerrar</Button>
          {shown.reserved ? (
            <Button disabled>Acceso reservado</Button>
          ) : (
            <Button onClick={requestToJoin}>
              <Users size={18} aria-hidden="true" />
              Solicitar unirme
            </Button>
          )}
        </>
      )}
    >
      <h3 className="mb-2 text-xl">{shown.name}</h3>
      <p className="mb-3">{shown.description}</p>
      <p className="mb-4 text-muted">{memberLabel(shown)}</p>
      <p className="m-0 text-sm text-muted">
        Los integrantes y solicitudes de ingreso se muestran solo según los permisos del grupo.
        La red de apoyo conserva el acceso reservado.
      </p>
    </Modal>
  );
}
