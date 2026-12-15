import { FieldShell } from './FieldShell.jsx';
import { controlClass, useFieldIds } from './fieldUtils.js';
import { cn } from '../lib/cn.js';

// options: [{ value, label, disabled? }]
export function Select({ label, options, placeholder, hint, error, id, required = false, className, ...props }) {
  const ids = useFieldIds({ id, hint, error });
  return (
    <FieldShell label={label} required={required} hint={hint} error={error} ids={ids}>
      <select
        {...props}
        id={ids.fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        className={cn(controlClass, className)}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>
        ))}
      </select>
    </FieldShell>
  );
}
