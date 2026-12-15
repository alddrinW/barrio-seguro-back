import { Button } from '../../../shared/components/Button.jsx';
import AdminModal from '../components/AdminModal.jsx';

export default function ConfirmInspectionModal({ open, draft, onClose, onConfirm }) {
  return (
    <AdminModal
      open={open}
      title="Confirmar inspección"
      description="El comprobante solo se verá en el historial de esta pantalla. No se adjuntan fotos."
      onClose={onClose}
    >
      {draft && (
        <dl className="m-0 grid gap-2">
          <div>
            <dt className="text-sm text-muted">Solicitud</dt>
            <dd className="m-0 font-bold">{draft.requestId}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Resultado</dt>
            <dd className="m-0 font-bold">{draft.result} · {draft.area}</dd>
          </div>
        </dl>
      )}
      <div className="flex flex-wrap gap-3">
        <Button onClick={onConfirm}>Registrar</Button>
        <Button variant="secondary" onClick={onClose}>Volver</Button>
      </div>
    </AdminModal>
  );
}
