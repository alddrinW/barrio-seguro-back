import { Field } from '../../../shared/components/Field.jsx';
import ConsentField from './ConsentField.jsx';
import { formatInputDate } from '../data/watchFormat.js';

function DateField({
  id,
  label,
  value,
  error,
  onOpen,
}) {
  const errorId = `${id}-error`;
  const formatted = value ? formatInputDate(value) : 'Elige una fecha';

  return (
    <div className="field">
      <label htmlFor={id}>{label} *</label>
      <button
        id={id}
        type="button"
        className="mor-cuid-date-button"
        aria-label={`${label}: ${formatted}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onClick={onOpen}
      >
        {formatted}
      </button>
      {error && (
        <small className="error-text" id={errorId}>{error}</small>
      )}
    </div>
  );
}

export default function AbsenceForm({
  draft,
  errors,
  onChange,
  onOpenCalendar,
}) {
  function update(partial) {
    onChange(partial);
  }

  return (
    <div className="mor-cuid-stack">
      <section className="card mor-cuid-card">
        <h2>Datos de la ausencia</h2>

        <div className="mor-cuid-grid">
          <Field
            id="absence-homeName"
            label="Nombre de la vivienda"
            required
            value={draft.homeName}
            error={errors.homeName}
            onChange={(event) => update({ homeName: event.target.value })}
          />

          <Field
            id="absence-address"
            label="Dirección"
            required
            placeholder="Calle, número y sector"
            autoComplete="off"
            value={draft.address}
            error={errors.address}
            onChange={(event) => update({ address: event.target.value })}
          />

          <DateField
            id="absence-departure"
            label="Fecha de salida"
            value={draft.departure}
            error={errors.departure}
            onOpen={() => onOpenCalendar('departure')}
          />

          <DateField
            id="absence-returnDate"
            label="Fecha de regreso"
            value={draft.returnDate}
            error={errors.returnDate}
            onOpen={() => onOpenCalendar('returnDate')}
          />
        </div>
      </section>

      <section className="card mor-cuid-card">
        <h2>Contactos de confianza</h2>

        <div className="mor-cuid-grid">
          <Field
            id="absence-trustedPhone"
            label="Teléfono de confianza"
            required
            inputMode="tel"
            autoComplete="off"
            placeholder="Escribe su número"
            value={draft.trustedPhone}
            error={errors.trustedPhone}
            onChange={(event) => update({ trustedPhone: event.target.value })}
          />

          <Field
            id="absence-otherPhone"
            label="Otro número (opcional)"
            inputMode="tel"
            autoComplete="off"
            placeholder="Escribe otro número"
            value={draft.otherPhone}
            error={errors.otherPhone}
            onChange={(event) => update({ otherPhone: event.target.value })}
          />

          <div className="field mor-cuid-span-2">
            <label htmlFor="absence-notes">Notas (opcional)</label>
            <textarea
              id="absence-notes"
              maxLength={240}
              placeholder="No incluyas llaves ni códigos"
              value={draft.notes}
              aria-invalid={errors.notes ? true : undefined}
              aria-describedby={errors.notes ? 'absence-notes-error' : undefined}
              onChange={(event) => update({ notes: event.target.value })}
            />
            {errors.notes && (
              <small className="error-text" id="absence-notes-error">
                {errors.notes}
              </small>
            )}
          </div>
        </div>
      </section>

      <section className="card mor-cuid-card">
        <h2>Permiso de la vivienda</h2>
        <ConsentField
          id="absence-consent"
          checked={draft.consent}
          error={errors.consent}
          onChange={(event) => update({ consent: event.target.checked })}
        >
          La vivienda es mía o tengo permiso para registrarla. Pide permiso antes de guardar un teléfono. Guardarlo no da acceso.
        </ConsentField>
      </section>
    </div>
  );
}
