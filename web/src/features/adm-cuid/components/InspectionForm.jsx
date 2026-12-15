import { Field } from '../../../shared/components/Field.jsx';
import SelectField from './SelectField.jsx';
import { inspectionAreas, inspectionResults } from '../data/mockInspections.js';

export default function InspectionForm({ requests, draft, errors, onChange }) {
  return (
    <div className="grid gap-4">
      <div className="grid gap-x-6 md:grid-cols-2">
        <SelectField
          id="inspection-request"
          label="Solicitud"
          required
          value={draft.requestId}
          options={requests.map((request) => request.id)}
          error={errors.requestId}
          onChange={(requestId) => onChange({ requestId })}
        />
        <Field
          id="inspection-at"
          label="Fecha y hora"
          required
          value={draft.at}
          error={errors.at}
          onChange={(event) => onChange({ at: event.target.value })}
        />
        <SelectField
          id="inspection-result"
          label="Resultado"
          required
          value={draft.result}
          options={inspectionResults}
          error={errors.result}
          onChange={(result) => onChange({ result })}
        />
        <SelectField
          id="inspection-area"
          label="Qué revisaste"
          required
          value={draft.area}
          options={inspectionAreas}
          error={errors.area}
          onChange={(area) => onChange({ area })}
        />
        <Field
          id="inspection-found"
          label="Qué encontraste"
          required
          value={draft.found}
          error={errors.found}
          onChange={(event) => onChange({ found: event.target.value })}
        />
        <Field
          id="inspection-next"
          label="Siguiente revisión"
          value={draft.next}
          onChange={(event) => onChange({ next: event.target.value })}
        />
      </div>

      <div className="grid gap-2">
        <p className="m-0 font-semibold">Evidencia y visibilidad</p>
        <label className="flex min-h-12 items-start gap-3" htmlFor="inspection-evidence">
          <input
            id="inspection-evidence"
            type="checkbox"
            className="mt-1 size-5"
            checked={draft.evidenceChecked}
            aria-invalid={errors.evidenceChecked ? true : undefined}
            onChange={(event) => onChange({ evidenceChecked: event.target.checked })}
          />
          <span>Adjunta una foto solo con permiso (opcional). Revisé quién puede ver la visita. Solo el titular y las personas con permiso verán el registro.</span>
        </label>
        {errors.evidenceChecked && <small className="text-danger">{errors.evidenceChecked}</small>}
      </div>
    </div>
  );
}
