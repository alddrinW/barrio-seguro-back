import { useState } from 'react';

import { Button } from '../../../shared/components/Button.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import SelectField from '../components/SelectField.jsx';
import SupportRequestModal from '../modals/SupportRequestModal.jsx';
import ReviewPermissionModal from '../modals/ReviewPermissionModal.jsx';
import { supportChannels, emptySupportDraft } from '../data/mockSupportContacts.js';
import { hasErrors, validateSupport } from '../data/adminRules.js';

export default function PrivateSupportPage({
  records,
  onOpenNetwork,
  onReview,
  onCreate,
}) {
  const [draft, setDraft] = useState(emptySupportDraft);
  const [errors, setErrors] = useState({});
  const [reviewOpen, setReviewOpen] = useState(false);
  const [permissionRecord, setPermissionRecord] = useState(null);

  function update(partial) {
    setDraft((current) => ({ ...current, ...partial }));
  }

  function handleReview(event) {
    event.preventDefault();
    const nextErrors = validateSupport(draft);
    setErrors(nextErrors);
    if (!hasErrors(nextErrors)) setReviewOpen(true);
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="mb-2">Registro reservado de apoyo</h1>
        <p className="m-0 text-muted">Solo el equipo asignado y autorizado puede ver los registros.</p>
      </header>

      <section className="rounded-xl border border-line bg-surface p-6">
        <h2>Registros asignados</h2>
        {records.map((record) => (
          <article key={record.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-4">
            <div>
              <strong>{record.id}</strong>
              <p className="m-0 text-sm text-muted">{record.detail}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`rounded-full px-2.5 py-1 text-sm ${record.permission === 'valido' ? 'bg-primary-soft text-primary' : 'bg-warning-soft text-warning'}`}>
                {record.permission === 'valido' ? 'Permiso válido' : 'Permiso pendiente'}
              </span>
              {record.permission === 'valido' ? (
                <Button variant="secondary" onClick={() => onOpenNetwork(record.id)}>Ver red de apoyo</Button>
              ) : (
                <Button variant="secondary" onClick={() => setPermissionRecord(record)}>Revisar permiso</Button>
              )}
            </div>
          </article>
        ))}
      </section>

      <form onSubmit={handleReview} noValidate>
        <section className="mt-4 rounded-xl border border-line bg-surface p-6">
          <h2>Datos necesarios para pedir apoyo</h2>
          <div className="grid gap-x-6 md:grid-cols-2">
            <Field id="support-name" label="Nombre" required placeholder="Nombres y apellidos" autoComplete="off" value={draft.name} error={errors.name} onChange={(event) => update({ name: event.target.value })} />
            <SelectField id="support-channel" label="Medio de contacto seguro" required value={draft.channel || 'Elige un medio'} options={['Elige un medio', ...supportChannels]} error={errors.channel} onChange={(channel) => update({ channel: channel === 'Elige un medio' ? '' : channel })} />
            <Field id="support-need" label="¿Qué apoyo necesita?" required placeholder="Describe solo lo necesario" value={draft.need} error={errors.need} onChange={(event) => update({ need: event.target.value })} />
            <Field id="support-place" label="Lugar de encuentro (opcional)" placeholder="Solo si hace falta" value={draft.place} onChange={(event) => update({ place: event.target.value })} />
          </div>
        </section>

        <section className="mt-4 rounded-xl border border-line bg-surface p-6">
          <h2>Permiso para guardar datos</h2>
          <div className="grid gap-x-6 md:grid-cols-2">
            <Field id="support-proof" label="Comprobante" required placeholder="Indica cómo se dio o adjunta" value={draft.proof} error={errors.proof} onChange={(event) => update({ proof: event.target.value })} />
            <Field id="support-giver" label="Quién lo dio" required placeholder="Persona o representante" autoComplete="off" value={draft.giver} error={errors.giver} onChange={(event) => update({ giver: event.target.value })} />
          </div>
          <Button type="submit">Revisar solicitud</Button>
        </section>
      </form>

      <SupportRequestModal
        open={reviewOpen}
        draft={draft}
        onClose={() => setReviewOpen(false)}
        onConfirm={() => {
          setReviewOpen(false);
          onCreate(draft);
          setDraft(emptySupportDraft);
        }}
      />
      <ReviewPermissionModal
        open={permissionRecord !== null}
        record={permissionRecord}
        onClose={() => setPermissionRecord(null)}
        onConfirm={() => {
          onReview(permissionRecord.id);
          setPermissionRecord(null);
        }}
      />
    </div>
  );
}
