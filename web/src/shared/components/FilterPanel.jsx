import { X } from 'lucide-react';
import { Checkbox } from './Checkbox.jsx';
import { Select } from './Select.jsx';
import { FieldShell } from './FieldShell.jsx';
import { controlClass, useFieldIds } from './fieldUtils.js';
import { buttonStyles } from './buttonStyles.js';
import { activeChips, removeFilterValue, toggleValue } from '../lib/filters.js';
import { cn } from '../lib/cn.js';

function InputField({ field, value, onChange }) {
  const ids = useFieldIds({ id: `filter-${field.key}` });
  return (
    <FieldShell label={field.label} ids={ids} className="mb-0">
      <input id={ids.fieldId} type={field.type === 'date' ? 'date' : 'text'} value={value} onChange={(event) => onChange(event.target.value)} className={controlClass} />
    </FieldShell>
  );
}

// fields: ver lib/filters.js. `value` es un objeto { [key]: string | string[] }.
export function FilterPanel({ fields, value, onChange, onClear, title = 'Filtros' }) {
  const set = (key, next) => onChange({ ...value, [key]: next });
  return (
    <form onSubmit={(event) => event.preventDefault()} aria-label={title} className="grid gap-4 rounded-xl border border-line bg-surface p-4">
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))]">
        {fields.map((field) => {
          if (field.type === 'select') {
            return <Select key={field.key} label={field.label} options={field.options} placeholder="Todos" value={value[field.key]} onChange={(event) => set(field.key, event.target.value)} className="mb-0" />;
          }
          if (field.type === 'checkboxes') {
            return (
              <fieldset key={field.key} className="m-0 grid gap-0 border-0 p-0">
                <legend className="mb-1 font-semibold">{field.label}</legend>
                {field.options.map((option) => (
                  <Checkbox key={option.value} label={option.label} checked={value[field.key].includes(option.value)} onChange={() => set(field.key, toggleValue(value[field.key], option.value))} />
                ))}
              </fieldset>
            );
          }
          return <InputField key={field.key} field={field} value={value[field.key]} onChange={(next) => set(field.key, next)} />;
        })}
      </div>
      {onClear && <div><button type="button" onClick={onClear} className={buttonStyles('secondary')}>Limpiar filtros</button></div>}
    </form>
  );
}

// Chips de los filtros activos, cada uno con botón para quitarlo.
export function FilterChips({ fields, value, onChange, className }) {
  const chips = activeChips(value, fields);
  if (!chips.length) return null;
  return (
    <ul aria-label="Filtros activos" className={cn('m-0 flex list-none flex-wrap gap-2 p-0', className)}>
      {chips.map((chip) => (
        <li key={`${chip.key}-${chip.value}`} className="inline-flex items-center gap-1 rounded-full bg-primary-soft py-0.5 pr-0.5 pl-3 text-sm text-primary">
          {chip.label}
          <button type="button" aria-label={`Quitar filtro ${chip.label}`} onClick={() => onChange(removeFilterValue(value, chip.key, chip.value))} className="grid size-8 cursor-pointer place-items-center rounded-full bg-transparent text-primary hover:bg-surface">
            <X size={14} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}
