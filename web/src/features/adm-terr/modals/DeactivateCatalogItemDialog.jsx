import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';

// 31B · Confirmar desactivación de un elemento de catálogo.
export function DeactivateCatalogItemDialog({ open, item, onCancel, onConfirm }) {
  return (
    <ConfirmDialog open={open} tone="danger" title="¿Desactivar este elemento?" confirmLabel="Desactivar" onCancel={onCancel} onConfirm={onConfirm}
      message={`«${item.name}» ya no se podrá elegir en formularios nuevos. Los avisos y registros existentes conservan este valor.`} />
  );
}
