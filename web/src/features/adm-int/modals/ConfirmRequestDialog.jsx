import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';
import { neighborhoodById } from '../data/mockNeighborhoods.js';

// 42A · Confirmar el envío de la solicitud.
export function ConfirmRequestDialog({ open, neighborhoodId, onCancel, onConfirm }) {
  const name = neighborhoodById(neighborhoodId)?.name ?? 'el barrio elegido';
  return (
    <ConfirmDialog open={open} title="¿Enviar la solicitud?" confirmLabel="Enviar solicitud" cancelLabel="Volver" onCancel={onCancel} onConfirm={onConfirm}
      message={`Se pedirá a la presidencia de ${name} que acepte el vínculo.`} />
  );
}
