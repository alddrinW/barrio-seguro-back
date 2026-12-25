import { cn } from '../lib/cn.js';

// Envoltorio común de los campos: etiqueta visible, control, ayuda y error.
export function FieldShell({ label, required, hint, error, ids, className, children }) {
  return (
    <div className={cn('mb-4 grid gap-2', className)}>
      <label htmlFor={ids.fieldId} className="font-semibold">
        {label}{required && ' *'}
      </label>
      {children}
      {hint && <small id={ids.hintId}>{hint}</small>}
      {error && <small id={ids.errorId} role="alert" className="text-danger">{error}</small>}
    </div>
  );
}
