import { useState } from 'react';

import { Field } from '../../../shared/components/Field.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import CuidModal from '../components/CuidModal.jsx';
import {
  hasErrors,
  validateTrustedContact,
} from '../data/watchFormat.js';

const emptyContact = { name: '', phone: '' };

export default function TrustedContactModal({
  open,
  onClose,
  onSave,
}) {
  const [contact, setContact] = useState(emptyContact);
  const [errors, setErrors] = useState({});

  function handleClose() {
    setContact(emptyContact);
    setErrors({});
    onClose();
  }

  function handleSave() {
    const nextErrors = validateTrustedContact(contact);

    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      name: contact.name.trim(),
      phone: contact.phone.trim(),
    });
    setContact(emptyContact);
    setErrors({});
  }

  return (
    <CuidModal
      open={open}
      title="Añadir un contacto de confianza"
      description="Usa un nombre y un teléfono de ejemplo. Guardarlo no da acceso por sí solo."
      onClose={handleClose}
    >
      <Field
        id="trusted-name"
        label="Nombre"
        required
        autoComplete="off"
        placeholder="Nombre de ejemplo"
        value={contact.name}
        error={errors.name}
        onChange={(event) => setContact((current) => ({
          ...current,
          name: event.target.value,
        }))}
      />

      <Field
        id="trusted-phone"
        label="Teléfono"
        required
        inputMode="tel"
        autoComplete="off"
        placeholder="Escribe un número de ejemplo"
        value={contact.phone}
        error={errors.phone}
        onChange={(event) => setContact((current) => ({
          ...current,
          phone: event.target.value,
        }))}
      />

      <div className="mor-cuid-dialog-actions">
        <Button onClick={handleSave}>Añadir</Button>
        <Button variant="secondary" onClick={handleClose}>Cancelar</Button>
      </div>
    </CuidModal>
  );
}
