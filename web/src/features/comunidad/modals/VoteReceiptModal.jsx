import { Check } from 'lucide-react';

import { Button } from '../../../shared/components/Button.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';
import { RECEIPT_CODE } from '../data/mockPolls.js';

// 44B · Comprobante de voto. El código es de ejemplo; no identifica la opción elegida.
export function VoteReceiptModal({ open, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Voto registrado"
      footer={(
        <Button className="w-full" onClick={onClose}>
          <Check size={18} aria-hidden="true" />
          Volver a votaciones
        </Button>
      )}
    >
      <div
        role="status"
        className="flex gap-3 rounded-lg border border-success/30 bg-success-soft p-4 text-success"
      >
        <Check size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
        <div>
          <strong>Tu voto quedó registrado</strong>
          <p className="m-0 text-ink">
            Comprobante de ejemplo: {RECEIPT_CODE}. Guárdalo si lo necesitas.
          </p>
        </div>
      </div>
    </Modal>
  );
}
