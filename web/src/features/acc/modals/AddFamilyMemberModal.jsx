import { useEffect, useState } from 'react';
import { CheckCircle2, UserPlus, X } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import { validateAddFamilyMemberFields } from '../data/mockAcc.js';

const INITIAL_FORM = {
  fullName: '',
  relationship: '',
  email: '',
  cedula: '',
  phone: '',
};

/** Modal local de alta visual para integrantes familiares. */
export default function AddFamilyMemberModal({ isOpen, onClose, onSave }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setSavedMessage('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateAddFamilyMemberFields(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    onSave({
      id: `fam-local-${Date.now()}`,
      fullName: form.fullName.trim(),
      relationship: form.relationship.trim(),
      verificationStatus: 'pendiente',
      verificationLabel: 'Pendiente',
      verificationTone: 'warning',
    });
    setForm(INITIAL_FORM);
    setErrors({});
    setSavedMessage('Familiar agregado correctamente en esta demostración local.');
  }

  if (!isOpen) {
    return null;
  }

  return (
    <div className="acc-modal-overlay" onMouseDown={onClose} role="presentation">
      <Card
        className="acc-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-family-member-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="acc-modal-dialog__header">
          <div>
            <span className="text-sm font-bold text-primary">ACC 26 · Unidad familiar</span>
            <h2 id="add-family-member-modal-title">Agregar familiar</h2>
          </div>
          <button type="button" className="acc-modal-close" onClick={onClose} aria-label="Cerrar modal">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {savedMessage && (
          <div className="acc-alert acc-alert--success" role="status">
            <CheckCircle2 size={20} aria-hidden="true" />
            <p>{savedMessage}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <Field label="Nombre completo" name="fullName" value={form.fullName} onChange={handleChange} error={errors.fullName} required />
          <Field label="Parentesco" name="relationship" placeholder="Ej. Hijo, madre o conviviente" value={form.relationship} onChange={handleChange} error={errors.relationship} required />
          <div className="acc-form-row">
            <Field label="Cédula (opcional)" name="cedula" inputMode="numeric" value={form.cedula} onChange={handleChange} error={errors.cedula} />
            <Field label="Teléfono (opcional)" name="phone" inputMode="tel" value={form.phone} onChange={handleChange} error={errors.phone} />
          </div>
          <Field label="Correo electrónico (opcional)" name="email" type="email" placeholder="familiar@barrioseguro.invalid" value={form.email} onChange={handleChange} error={errors.email} />
          <div className="acc-modal-dialog__actions">
            <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
            <Button type="submit" variant="primary"><UserPlus size={18} aria-hidden="true" />Agregar familiar</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}