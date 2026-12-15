import { Field } from '../../../shared/components/Field.jsx';
import SelectField from './SelectField.jsx';
import { assigneeOptions, frequencyOptions } from '../data/mockWatchRequests.js';

export default function WatchAssignmentForm({ draft, errors, onChange }) {
  return (
    <div className="grid gap-x-6 md:grid-cols-2">
      <SelectField
        id="assign-owner"
        label="Responsable"
        required
        value={draft.assignee || 'Selecciona una persona'}
        options={['Selecciona una persona', ...assigneeOptions]}
        error={errors.assignee}
        onChange={(assignee) => onChange({
          assignee: assignee === 'Selecciona una persona' ? '' : assignee,
        })}
      />
      <Field
        id="assign-from"
        label="Desde"
        required
        value={draft.from}
        error={errors.from}
        onChange={(event) => onChange({ from: event.target.value })}
      />
      <Field
        id="assign-until"
        label="Hasta"
        required
        value={draft.until}
        error={errors.until}
        onChange={(event) => onChange({ until: event.target.value })}
      />
      <SelectField
        id="assign-frequency"
        label="Frecuencia"
        required
        value={draft.frequency}
        options={frequencyOptions}
        error={errors.frequency}
        onChange={(frequency) => onChange({ frequency })}
      />
      <SelectField
        id="assign-priority"
        label="Prioridad"
        required
        value={draft.priority}
        options={['Baja', 'Normal', 'Alta']}
        onChange={(priority) => onChange({ priority })}
      />
      <Field
        id="assign-note"
        label="Nota para la visita"
        required
        value={draft.note}
        error={errors.note}
        onChange={(event) => onChange({ note: event.target.value })}
      />
    </div>
  );
}
