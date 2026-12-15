import { useState } from 'react';
import { Button } from '../../../shared/components/Button.jsx';
import { FieldShell } from '../../../shared/components/FieldShell.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';
import { Switch } from '../../../shared/components/Switch.jsx';
import { TextArea } from '../../../shared/components/TextArea.jsx';
import { controlClass, useFieldIds } from '../../../shared/components/fieldUtils.js';
import { useToast } from '../../../shared/components/toastContext.js';
import { validateCatalogItem } from '../data/mockCatalogs.js';
import { demoNotice } from '../ui.js';

// 31A · Editar elemento de catálogo, con errores por campo.
export function EditCatalogItemModal({ open, onClose, item, siblingNames = [] }) {
  const toast = useToast();
  const [values, setValues] = useState({ name: item.name, description: item.description, active: item.active });
  const [errors, setErrors] = useState({});
  const others = siblingNames.filter((name) => name !== item.name);
  const nameIds = useFieldIds({ id: 'catalog-name', error: errors.name });

  const submit = (event) => {
    event.preventDefault();
    const found = validateCatalogItem(values, others);
    setErrors(found);
    if (Object.keys(found).length) return;
    toast.show({ tone: 'success', title: 'Elemento actualizado (simulación)' });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Editar elemento" description={item.name}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" form="edit-catalog-form">Guardar</Button></>}>
      <p className={demoNotice}>Entorno visual: los cambios no se guardan.</p>
      <form id="edit-catalog-form" onSubmit={submit} noValidate className="mt-4">
        <FieldShell label="Nombre" required error={errors.name} ids={nameIds}>
          <input id={nameIds.fieldId} value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} aria-invalid={errors.name ? true : undefined} aria-describedby={nameIds.describedBy} className={controlClass} />
        </FieldShell>
        <TextArea label="Descripción" rows={2} maxLength={120} value={values.description} onChange={(event) => setValues({ ...values, description: event.target.value })} error={errors.description} />
        <Switch label="Activo" checked={values.active} onChange={(active) => setValues({ ...values, active })} />
      </form>
    </Modal>
  );
}
