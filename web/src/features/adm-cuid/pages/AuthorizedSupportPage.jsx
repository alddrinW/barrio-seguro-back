import { useState } from 'react';

import { Button } from '../../../shared/components/Button.jsx';
import { Empty } from '../../../shared/components/Feedback.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import SelectField from '../components/SelectField.jsx';
import SupportContactCard from '../components/SupportContactCard.jsx';
import AuthorizedContactModal from '../modals/AuthorizedContactModal.jsx';
import RevokePermissionModal from '../modals/RevokePermissionModal.jsx';
import {
  authorizedPeople,
  emptyAuthorizedDraft,
  supportScopes,
} from '../data/mockSupportContacts.js';
import { hasErrors, validateAuthorized } from '../data/adminRules.js';

export default function AuthorizedSupportPage({
  record,
  contacts,
  onAdd,
  onRevoke,
  onBack,
}) {
  const [draft, setDraft] = useState(emptyAuthorizedDraft);
  const [errors, setErrors] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [revokeContact, setRevokeContact] = useState(null);

  if (!record) {
    return (
      <Empty title="No encontramos ese registro">
        <Button onClick={onBack}>Volver al registro reservado</Button>
      </Empty>
    );
  }

  const visible = contacts.filter((contact) => contact.recordId === record.id);

  function handleAdd() {
    const nextErrors = validateAuthorized(draft);
    setErrors(nextErrors);
    if (!hasErrors(nextErrors)) setConfirmOpen(true);
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="mb-2">Red de apoyo autorizada</h1>
        <p className="m-0 text-muted">Revisa quién puede ayudar y a qué datos puede acceder.</p>
      </header>

      <section className="rounded-xl border border-line bg-surface p-6">
        <h2>{record.id} · Permisos vigentes</h2>
        {visible.map((contact) => (
          <SupportContactCard
            key={contact.id}
            contact={contact}
            onEdit={setRevokeContact}
          />
        ))}
      </section>

      <section className="mt-4 rounded-xl border border-line bg-surface p-6">
        <h2>Añadir contacto autorizado</h2>
        <div className="grid gap-x-6 md:grid-cols-2">
          <SelectField
            id="authorized-person"
            label="Persona de apoyo"
            required
            value={draft.person || 'Selecciona una persona'}
            options={['Selecciona una persona', ...authorizedPeople]}
            error={errors.person}
            onChange={(person) => setDraft((current) => ({
              ...current,
              person: person === 'Selecciona una persona' ? '' : person,
            }))}
          />
          <SelectField
            id="authorized-scope"
            label="Alcance"
            required
            value={draft.scope}
            options={supportScopes}
            error={errors.scope}
            onChange={(scope) => setDraft((current) => ({ ...current, scope }))}
          />
          <div className="md:col-span-2">
            <Field
              id="authorized-until"
              label="Hasta cuándo"
              required
              placeholder="Fecha dentro del permiso"
              value={draft.until}
              error={errors.until}
              onChange={(event) => setDraft((current) => ({ ...current, until: event.target.value }))}
            />
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-xl border border-line bg-surface p-6">
        <h2>Aprobación</h2>
        <label className="flex min-h-12 items-start gap-3" htmlFor="authorized-approved">
          <input
            id="authorized-approved"
            type="checkbox"
            className="mt-1 size-5"
            checked={draft.approved}
            onChange={(event) => setDraft((current) => ({ ...current, approved: event.target.checked }))}
          />
          <span>La persona atendida aprueba el contacto y su alcance.</span>
        </label>
        {errors.approved && <small className="text-danger">{errors.approved}</small>}
        <div className="mt-4 flex flex-wrap gap-3">
          <Button onClick={handleAdd}>Añadir a la red</Button>
          <Button variant="secondary" onClick={onBack}>Volver</Button>
        </div>
      </section>

      <AuthorizedContactModal
        open={confirmOpen}
        draft={draft}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          onAdd(record.id, draft);
          setDraft(emptyAuthorizedDraft);
          setConfirmOpen(false);
        }}
      />
      <RevokePermissionModal
        open={revokeContact !== null}
        contact={revokeContact}
        onClose={() => setRevokeContact(null)}
        onConfirm={() => {
          onRevoke(revokeContact.id);
          setRevokeContact(null);
        }}
      />
    </div>
  );
}
