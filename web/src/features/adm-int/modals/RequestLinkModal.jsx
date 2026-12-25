import { useState } from 'react';
import { Button } from '../../../shared/components/Button.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';
import { Select } from '../../../shared/components/Select.jsx';
import { TextArea } from '../../../shared/components/TextArea.jsx';
import { links, neighborhoods, requestableNeighborhoods, validateLinkRequest } from '../data/mockNeighborhoods.js';
import { demoNotice } from '../ui.js';

// 42 · Solicitar vinculación. Al enviar, pasa a la confirmación 42A.
export function RequestLinkModal({ open, onClose, onSubmit }) {
  const [values, setValues] = useState({ neighborhoodId: '', message: '' });
  const [errors, setErrors] = useState({});
  const options = requestableNeighborhoods(neighborhoods, links).map((item) => ({ value: item.id, label: item.name }));

  const submit = (event) => {
    event.preventDefault();
    const found = validateLinkRequest(values);
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(values);
  };

  return (
    <Modal open={open} onClose={onClose} title="Solicitar vinculación" description="Elige el barrio con el que quieres coordinarte."
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" form="request-link-form">Continuar</Button></>}>
      <p className={demoNotice}>Entorno visual: no se envía ninguna solicitud real.</p>
      <form id="request-link-form" onSubmit={submit} noValidate className="mt-4">
        <Select label="Barrio" required placeholder="Selecciona un barrio" options={options} value={values.neighborhoodId} onChange={(event) => setValues({ ...values, neighborhoodId: event.target.value })} error={errors.neighborhoodId} />
        <TextArea label="Mensaje (opcional)" rows={3} maxLength={300} value={values.message} onChange={(event) => setValues({ ...values, message: event.target.value })} error={errors.message} hint="No escribas datos personales de vecinos." />
      </form>
    </Modal>
  );
}
