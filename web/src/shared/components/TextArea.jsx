import { FieldShell } from './FieldShell.jsx';
import { controlClass, useFieldIds } from './fieldUtils.js';
import { cn } from '../lib/cn.js';

// Con `maxLength` muestra el contador de caracteres usados.
export function TextArea({ label, hint, error, id, required = false, rows = 4, maxLength, value, className, ...props }) {
  const ids = useFieldIds({ id, hint, error });
  const used = typeof value === 'string' ? value.length : undefined;
  return (
    <FieldShell label={label} required={required} hint={hint} error={error} ids={ids}>
      <textarea
        {...props}
        id={ids.fieldId}
        rows={rows}
        value={value}
        maxLength={maxLength}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        className={cn(controlClass, 'resize-y', className)}
      />
      {maxLength && used !== undefined && (
        <small className="text-right text-muted">{used}/{maxLength}</small>
      )}
    </FieldShell>
  );
}
