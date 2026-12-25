import { useId } from 'react';
import { cn } from '../lib/cn.js';

// options: [{ value, label, hint?, disabled? }]. Navegación con flechas incluida (nativa).
export function RadioGroup({ legend, name, options, value, onChange, hint, error, required = false, inline = false, className }) {
  const groupId = useId();
  const fieldName = name || groupId;
  const describedBy = [hint && `${groupId}-hint`, error && `${groupId}-error`].filter(Boolean).join(' ') || undefined;

  return (
    <fieldset className={cn('mb-4 grid gap-2 border-0 p-0', className)} aria-describedby={describedBy}>
      <legend className="mb-1 font-semibold">{legend}{required && ' *'}</legend>
      <div className={cn('grid gap-1', inline && 'grid-flow-col auto-cols-max gap-x-6')}>
        {options.map((option) => {
          const optionId = `${groupId}-${option.value}`;
          return (
            <div key={option.value} className="flex min-h-11 items-start gap-3 py-2">
              <input
                id={optionId}
                type="radio"
                name={fieldName}
                value={option.value}
                checked={value === option.value}
                disabled={option.disabled}
                required={required}
                onChange={() => onChange?.(option.value)}
                className="mt-0.5 size-5 shrink-0 cursor-pointer accent-primary"
              />
              <label htmlFor={optionId} className="cursor-pointer">
                {option.label}
                {option.hint && <small className="block text-muted">{option.hint}</small>}
              </label>
            </div>
          );
        })}
      </div>
      {hint && <small id={`${groupId}-hint`}>{hint}</small>}
      {error && <small id={`${groupId}-error`} role="alert" className="text-danger">{error}</small>}
    </fieldset>
  );
}
