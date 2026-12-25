import { Select } from '../../../shared/components/Select.jsx';
import { FieldShell } from '../../../shared/components/FieldShell.jsx';
import { controlClass, useFieldIds } from '../../../shared/components/fieldUtils.js';
import { CATEGORIES, PERIODS, validateDateRange } from '../data/mockAnalytics.js';

function DateField({ id, label, value, onChange, error }) {
  const ids = useFieldIds({ id, error });
  return (
    <FieldShell label={label} error={error} ids={ids} className="mb-0">
      <input id={ids.fieldId} type="date" value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={error ? true : undefined} aria-describedby={ids.describedBy} className={controlClass} />
    </FieldShell>
  );
}

// Filtros de la pantalla 10. `value`: { period, category, from, to }.
export function AnalyticsFilters({ value, onChange }) {
  const errors = validateDateRange(value);
  const set = (key) => (event) => onChange({ ...value, [key]: event.target.value });
  return (
    <form aria-label="Filtros de estadísticas" onSubmit={(event) => event.preventDefault()} className="grid gap-4 rounded-xl border border-line bg-surface p-4 [grid-template-columns:repeat(auto-fit,minmax(13rem,1fr))]">
      <Select label="Periodo" options={PERIODS} value={value.period} onChange={set('period')} className="mb-0" />
      <Select label="Categoría" placeholder="Todas" options={CATEGORIES} value={value.category} onChange={set('category')} className="mb-0" />
      <DateField id="analytics-from" label="Desde (opcional)" value={value.from} onChange={(from) => onChange({ ...value, from })} />
      <DateField id="analytics-to" label="Hasta (opcional)" value={value.to} onChange={(to) => onChange({ ...value, to })} error={errors.to} />
    </form>
  );
}
