import { useState } from 'react';
import { Button } from '../../../shared/components/Button.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { ResidentForm } from '../components/ResidentForm.jsx';
import { validateResident } from '../data/mockFamilies.js';
import { demoNotice } from '../ui.js';

// 12A · Editar residente. La cédula se muestra solo enmascarada y no se edita aquí.
export function EditResidentModal({ open, onClose, resident }) {
  const toast = useToast();
  const [values, setValues] = useState(() => ({ name: resident.name, relationship: resident.relationship, ageGroup: resident.ageGroup, phone: resident.phone ?? '' }));
  const [errors, setErrors] = useState({});

  const submit = (event) => {
    event.preventDefault();
    const found = validateResident(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    toast.show({ tone: 'success', title: 'Residente actualizado (simulación)' });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Editar residente" description={resident.nationalIdMasked ? `Cédula ${resident.nationalIdMasked}` : 'Sin cédula registrada'}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" form="edit-resident-form">Guardar cambios</Button></>}>
      <p className={demoNotice}>Entorno visual: los cambios no se guardan.</p>
      <form id="edit-resident-form" onSubmit={submit} noValidate className="mt-4">
        <ResidentForm prefix="edit-resident" values={values} errors={errors} onChange={setValues} />
      </form>
    </Modal>
  );
}
