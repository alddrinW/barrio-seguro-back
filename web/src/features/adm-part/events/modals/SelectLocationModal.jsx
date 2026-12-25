import { useState } from 'react';
import { Check, MapPin } from 'lucide-react';

import { Button } from '../../../../shared/components/Button.jsx';
import { Modal } from '../../../../shared/components/Modal.jsx';
import { Select } from '../../../../shared/components/Select.jsx';
import { LOCATIONS } from '../data/mockAdminEvents.js';

const verified = LOCATIONS.filter((location) => location.verified);
const options = verified.map(({ id, name }) => ({ value: id, label: name }));
const blocks = Array.from({ length: 12 }, (_, index) => index);

// 17A · Seleccionar ubicación. Solo se ofrecen puntos públicos verificados; el mapa es ilustrativo.
export function SelectLocationModal({ open, onClose, value, onSelect }) {
  const [selected, setSelected] = useState(() =>
    verified.some((location) => location.id === value) ? value : verified[0].id,
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Seleccionar ubicación"
      footer={(
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => onSelect(selected)}>
            <Check size={18} aria-hidden="true" />
            Usar este punto
          </Button>
        </>
      )}
    >
      <Select
        label="Punto público verificado"
        required
        options={options}
        value={selected}
        onChange={(event) => setSelected(event.target.value)}
      />

      <div
        role="img"
        aria-label="Mapa ilustrativo con el punto seleccionado"
        className="relative grid h-48 grid-cols-4 gap-2 overflow-hidden rounded-lg bg-map p-2"
      >
        {blocks.map((block) => (
          <span key={block} className="rounded bg-line/60" />
        ))}
        <span className="absolute inset-x-[25%] inset-y-[18%] rounded-lg bg-success/20" />
        <span className="absolute top-2 left-2 rounded bg-surface px-2 py-0.5 text-xs text-muted">Mapa ilustrativo</span>
        <span className="absolute top-1/2 left-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary text-white">
          <MapPin size={18} aria-hidden="true" />
        </span>
      </div>
    </Modal>
  );
}
