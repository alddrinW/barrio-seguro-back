import { useState } from 'react';

import { Button } from '../../../shared/components/Button.jsx';
import InstitutionalContactForm from '../components/InstitutionalContactForm.jsx';
import PublishContactModal from '../modals/PublishContactModal.jsx';
import HideContactModal from '../modals/HideContactModal.jsx';
import { hasErrors, validateContact } from '../data/adminRules.js';

export default function EditContactPage({
  draft,
  editing,
  onChange,
  onSave,
  onHide,
  onCancel,
}) {
  const [errors, setErrors] = useState({});
  const [publishOpen, setPublishOpen] = useState(false);
  const [hideOpen, setHideOpen] = useState(false);

  function handlePublish() {
    const nextErrors = validateContact(draft);
    setErrors(nextErrors);
    if (!hasErrors(nextErrors)) setPublishOpen(true);
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="mb-2">{editing ? 'Editar contacto' : 'Agregar contacto'}</h1>
        <p className="m-0 text-muted">Completa los datos oficiales antes de publicar.</p>
      </header>

      <InstitutionalContactForm
        draft={draft}
        errors={errors}
        onChange={(partial) => {
          onChange(partial);
          setErrors((current) => {
            const next = { ...current };
            Object.keys(partial).forEach((key) => {
              delete next[key];
            });
            return next;
          });
        }}
      />

      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={handlePublish}>Publicar</Button>
        <Button variant="secondary" onClick={() => onSave('borrador')}>Guardar borrador</Button>
        {editing && (
          <Button variant="secondary" onClick={() => setHideOpen(true)}>Ocultar</Button>
        )}
        <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
      </div>

      <PublishContactModal
        open={publishOpen}
        name={draft.name}
        onClose={() => setPublishOpen(false)}
        onConfirm={() => {
          setPublishOpen(false);
          onSave('publico');
        }}
      />
      <HideContactModal
        open={hideOpen}
        name={draft.name}
        onClose={() => setHideOpen(false)}
        onConfirm={() => {
          setHideOpen(false);
          onHide();
        }}
      />
    </div>
  );
}
