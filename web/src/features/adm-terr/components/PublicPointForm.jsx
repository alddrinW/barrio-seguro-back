import { Select } from '../../../shared/components/Select.jsx';
import { Switch } from '../../../shared/components/Switch.jsx';
import { TextArea } from '../../../shared/components/TextArea.jsx';
import { FieldShell } from '../../../shared/components/FieldShell.jsx';
import { controlClass, useFieldIds } from '../../../shared/components/fieldUtils.js';
import { POINT_TYPES } from '../data/mockPublicPoints.js';
import { formGrid } from '../ui.js';

// Formulario controlado: los valores y errores vienen de la página.
export function PublicPointForm({ values, errors = {}, onChange }) {
  const nameIds = useFieldIds({ id: 'point-name', error: errors.name });
  const set = (key) => (event) => onChange({ ...values, [key]: event.target.value });
  return (
    <div className={formGrid}>
      <FieldShell label="Nombre del punto" required error={errors.name} ids={nameIds}>
        <input id={nameIds.fieldId} value={values.name} onChange={set('name')} maxLength={80} autoComplete="off" required aria-invalid={errors.name ? true : undefined} aria-describedby={nameIds.describedBy} className={controlClass} />
      </FieldShell>
      <Select label="Tipo de punto" required placeholder="Selecciona un tipo" options={POINT_TYPES} value={values.type} onChange={set('type')} error={errors.type} />
      <TextArea label="Referencia de ubicación" rows={3} maxLength={200} value={values.reference} onChange={set('reference')} error={errors.reference} hint="Describe cómo llegar. En esta fase no se usa el GPS." />
      <Switch label="Punto activo" checked={values.active} onChange={(active) => onChange({ ...values, active })} hint="Si está inactivo, deja de verse en el mapa de los vecinos." />
    </div>
  );
}
