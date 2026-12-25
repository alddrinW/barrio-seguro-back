import { useState } from 'react';
import { Button } from '../../../shared/components/Button.jsx';
import { Checkbox } from '../../../shared/components/Checkbox.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';
import { Select } from '../../../shared/components/Select.jsx';
import { TextArea } from '../../../shared/components/TextArea.jsx';
import { ALERT_TEMPLATES, validateBroadcast } from '../data/mockMessages.js';
import { links, neighborhoodById } from '../data/mockNeighborhoods.js';
import { demoNotice } from '../ui.js';

const activeLinks = links.filter((link) => link.status === 'activo').map((link) => neighborhoodById(link.neighborhoodId));

// 44 · Compartir alerta con barrios vinculados. Comparte lo mínimo: tipo de alerta y zona aproximada.
export function ShareAlertModal({ open, onClose, onSubmit }) {
  const [values, setValues] = useState({ neighborhoodIds: [], alert: '', note: '' });
  const [errors, setErrors] = useState({});

  const toggle = (id) => setValues((current) => ({ ...current, neighborhoodIds: current.neighborhoodIds.includes(id) ? current.neighborhoodIds.filter((item) => item !== id) : [...current.neighborhoodIds, id] }));
  const submit = (event) => {
    event.preventDefault();
    const found = validateBroadcast(values);
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(values);
  };

  return (
    <Modal open={open} onClose={onClose} title="Compartir alerta" description="Se comparte solo el tipo de alerta y una zona aproximada, sin datos de personas."
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" form="share-alert-form">Continuar</Button></>}>
      <p className={demoNotice}>Entorno visual: no se envía ninguna alerta real.</p>
      <form id="share-alert-form" onSubmit={submit} noValidate className="mt-4">
        <fieldset className="m-0 mb-4 grid gap-0 border-0 p-0" aria-describedby={errors.neighborhoodIds ? 'share-barrios-error' : undefined}>
          <legend className="mb-1 font-semibold">Barrios que recibirán la alerta *</legend>
          {activeLinks.map((item) => <Checkbox key={item.id} label={item.name} checked={values.neighborhoodIds.includes(item.id)} onChange={() => toggle(item.id)} />)}
          {errors.neighborhoodIds && <small id="share-barrios-error" role="alert" className="text-danger">{errors.neighborhoodIds}</small>}
        </fieldset>
        <Select label="Tipo de alerta" required placeholder="Selecciona" options={ALERT_TEMPLATES} value={values.alert} onChange={(event) => setValues({ ...values, alert: event.target.value })} error={errors.alert} />
        <TextArea label="Nota (opcional)" rows={2} maxLength={200} value={values.note} onChange={(event) => setValues({ ...values, note: event.target.value })} error={errors.note} hint="No incluyas nombres, direcciones exactas ni teléfonos." />
      </form>
    </Modal>
  );
}
