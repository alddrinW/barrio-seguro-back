import { Button } from '../../../shared/components/Button.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';

// 31C · Referencia de solo lectura: qué módulos usan el elemento (supuesto; confirmar con el diseño).
export function CatalogReferenceModal({ open, item, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="Dónde se usa" description={item.name} footer={<Button variant="secondary" onClick={onClose}>Cerrar</Button>}>
      {item.usedIn.length === 0 ? <p>Este elemento aún no se usa en ninguna pantalla.</p> : (
        <>
          <p>Este elemento aparece en las pantallas de:</p>
          <ul>{item.usedIn.map((code) => <li key={code}>{code}</li>)}</ul>
        </>
      )}
    </Modal>
  );
}
