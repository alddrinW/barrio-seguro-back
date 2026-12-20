import { useState } from 'react';

import { Button } from '../../../shared/components/Button.jsx';
import AbsenceForm from '../components/AbsenceForm.jsx';
import CalendarModal from '../modals/CalendarModal.jsx';
import {
  hasErrors,
  validateAbsence,
} from '../data/watchFormat.js';

const fieldOrder = [
  'homeName',
  'address',
  'departure',
  'returnDate',
  'trustedPhone',
  'otherPhone',
  'notes',
  'consent',
];

export default function RegisterAbsencePage({
  draft,
  onChange,
  onContinue,
  onCancel,
}) {
  const [errors, setErrors] = useState({});
  const [calendarField, setCalendarField] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateAbsence(draft);
    setErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      const firstField = fieldOrder.find((field) => nextErrors[field]);
      document.getElementById(`absence-${firstField}`)?.focus();
      return;
    }

    onContinue();
  }

  return (
    <div className="mor-cuid">
      <header className="mor-cuid-heading">
        <h1>Registrar ausencia</h1>
        <p>
          Indica dónde y cuándo estarás fuera. Tu dirección no aparece en el mapa público.
        </p>
      </header>

      <form onSubmit={handleSubmit} noValidate>
        {hasErrors(errors) && (
          <p className="error-text" role="alert">
            Revisa los campos marcados antes de continuar.
          </p>
        )}

        <AbsenceForm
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
          onOpenCalendar={setCalendarField}
        />

        <div className="mor-cuid-actions">
          <Button type="submit">Continuar</Button>
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </form>

      <CalendarModal
        open={calendarField !== null}
        field={calendarField}
        value={calendarField ? draft[calendarField] : ''}
        min={calendarField === 'returnDate' ? draft.departure : ''}
        onSelect={(iso) => {
          if (!calendarField) return;
          onChange({ [calendarField]: iso });
          setErrors((current) => {
            const next = { ...current };
            delete next[calendarField];
            return next;
          });
          setCalendarField(null);
        }}
        onClose={() => setCalendarField(null)}
      />

      <p className="mor-cuid-demo-note">
        Datos de demostración. El teléfono no se guarda fuera de esta pantalla.
      </p>
    </div>
  );
}
