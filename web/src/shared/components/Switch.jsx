import { useFieldIds } from './fieldUtils.js';
import { cn } from '../lib/cn.js';

// Interruptor accesible: role="switch" con aria-checked. Controlado: `checked` + `onChange(nuevoValor)`.
export function Switch({ label, checked, onChange, hint, id, disabled = false, className }) {
  const ids = useFieldIds({ id, hint });
  return (
    <div className={cn('grid gap-1', className)}>
      <div className="flex min-h-11 items-center justify-between gap-4">
        <label htmlFor={ids.fieldId} className="cursor-pointer font-semibold">{label}</label>
        <button
          id={ids.fieldId}
          type="button"
          role="switch"
          aria-checked={checked}
          aria-describedby={ids.describedBy}
          disabled={disabled}
          onClick={() => onChange?.(!checked)}
          className={cn(
            'relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-55',
            checked ? 'bg-primary' : 'bg-muted',
          )}
        >
          <span
            aria-hidden="true"
            className={cn('size-5 rounded-full bg-white transition-transform motion-reduce:transition-none', checked ? 'translate-x-6' : 'translate-x-1')}
          />
        </button>
      </div>
      {hint && <small id={ids.hintId}>{hint}</small>}
    </div>
  );
}
