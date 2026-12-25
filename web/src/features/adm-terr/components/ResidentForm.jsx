import { Select } from '../../../shared/components/Select.jsx';
import { FieldShell } from '../../../shared/components/FieldShell.jsx';
import { controlClass, useFieldIds } from '../../../shared/components/fieldUtils.js';
import { AGE_GROUPS, RELATIONSHIPS } from '../data/mockFamilies.js';
import { formGrid } from '../ui.js';

function TextInput({ id, label, value, onChange, error, required, ...props }) {
  const ids = useFieldIds({ id, error });
  return (
    <FieldShell label={label} required={required} error={error} ids={ids}>
      <input {...props} id={ids.fieldId} value={value} onChange={onChange} required={required} aria-invalid={error ? true : undefined} aria-describedby={ids.describedBy} className={controlClass} />
    </FieldShell>
  );
}

// Datos de un residente. `prefix` evita ids repetidos cuando hay varios en pantalla; `errors` usa claves sin prefijo.
export function ResidentForm({ prefix, values, errors = {}, onChange, withPhone = true }) {
  const set = (key) => (event) => onChange({ ...values, [key]: event.target.value });
  return (
    <div className={formGrid}>
      <TextInput id={`${prefix}-name`} label="Nombre completo" required autoComplete="off" value={values.name} onChange={set('name')} error={errors.name} />
      <Select id={`${prefix}-relationship`} label="Parentesco" required placeholder="Selecciona" options={RELATIONSHIPS} value={values.relationship} onChange={set('relationship')} error={errors.relationship} />
      <Select id={`${prefix}-age`} label="Grupo de edad" required placeholder="Selecciona" options={AGE_GROUPS} value={values.ageGroup} onChange={set('ageGroup')} error={errors.ageGroup} />
      {withPhone && <TextInput id={`${prefix}-phone`} label="Teléfono (opcional)" inputMode="numeric" autoComplete="off" value={values.phone ?? ''} onChange={set('phone')} error={errors.phone} />}
    </div>
  );
}
