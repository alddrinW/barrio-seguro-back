import { Field } from '../../../shared/components/Field.jsx';
import SelectField from './SelectField.jsx';
import {
  contactAudiences,
  contactPriorities,
  contactServices,
} from '../data/mockInstitutionalContacts.js';

export default function InstitutionalContactForm({ draft, errors, onChange }) {
  function update(partial) {
    onChange(partial);
  }

  return (
    <div className="grid gap-4">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2>Nuevo contacto</h2>
        <div className="grid gap-x-6 md:grid-cols-2">
          <Field
            id="contact-name"
            label="Institución"
            required
            placeholder="Nombre oficial"
            autoComplete="off"
            value={draft.name}
            error={errors.name}
            onChange={(event) => update({ name: event.target.value })}
          />
          <SelectField
            id="contact-service"
            label="Servicio"
            required
            value={draft.service || 'Selecciona servicio'}
            options={['Selecciona servicio', ...contactServices]}
            error={errors.service}
            onChange={(service) => update({ service: service === 'Selecciona servicio' ? '' : service })}
          />
          <SelectField
            id="contact-audience"
            label="Quién podrá verlo"
            required
            value={draft.audience}
            options={contactAudiences}
            error={errors.audience}
            onChange={(audience) => update({ audience })}
          />
          <SelectField
            id="contact-priority"
            label="Prioridad"
            value={draft.priority}
            options={contactPriorities}
            onChange={(priority) => update({ priority })}
          />
          <Field
            id="contact-phone"
            label="Teléfono institucional"
            placeholder="Por confirmar"
            autoComplete="off"
            value={draft.phone}
            onChange={(event) => update({ phone: event.target.value })}
          />
          <Field
            id="contact-email"
            label="Correo institucional"
            placeholder="Correo oficial"
            autoComplete="off"
            value={draft.email}
            onChange={(event) => update({ email: event.target.value })}
          />
          <Field
            id="contact-address"
            label="Dirección institucional"
            placeholder="Dirección oficial"
            autoComplete="off"
            value={draft.address}
            onChange={(event) => update({ address: event.target.value })}
          />
          <Field
            id="contact-schedule"
            label="Horario y atención"
            placeholder="Indica horario"
            value={draft.schedule}
            onChange={(event) => update({ schedule: event.target.value })}
          />
        </div>
      </section>

      <section className="rounded-xl border border-line bg-surface p-6">
        <h2>Verificación para publicar</h2>
        <div className="grid gap-x-6 md:grid-cols-2">
          <Field
            id="contact-source"
            label="Fuente oficial"
            required
            placeholder="Añade enlace o documento"
            value={draft.source}
            error={errors.source}
            onChange={(event) => update({ source: event.target.value })}
          />
          <Field
            id="contact-reviewer"
            label="Quién revisó"
            required
            placeholder="Pendiente"
            autoComplete="off"
            value={draft.reviewer}
            error={errors.reviewer}
            onChange={(event) => update({ reviewer: event.target.value })}
          />
          <Field
            id="contact-review-date"
            label="Fecha de revisión"
            required
            placeholder="Pendiente"
            value={draft.reviewDate}
            error={errors.reviewDate}
            onChange={(event) => update({ reviewDate: event.target.value })}
          />
        </div>
      </section>
    </div>
  );
}
