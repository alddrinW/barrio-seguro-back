import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';

// 44A · Confirmar el envío. No afirma que algo "se envió" ni que "se entregó".
export function ConfirmShareDialog({ open, count, onCancel, onConfirm }) {
  return (
    <ConfirmDialog open={open} title="¿Compartir esta alerta?" confirmLabel="Compartir alerta" cancelLabel="Volver" onCancel={onCancel} onConfirm={onConfirm}
      message={`La alerta quedaría lista para ${count} ${count === 1 ? 'barrio vinculado' : 'barrios vinculados'}. Revisa que no incluya datos personales.`} />
  );
}
