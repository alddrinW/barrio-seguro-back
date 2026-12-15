import { useEffect, useRef } from 'react';
import { useFieldIds } from './fieldUtils.js';
import { cn } from '../lib/cn.js';

// `indeterminate` sirve para "seleccionar todo" cuando solo hay algunos marcados.
export function Checkbox({ label, hint, error, id, indeterminate = false, className, ...props }) {
  const ids = useFieldIds({ id, hint, error });
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <div className={cn('grid gap-1', className)}>
      <div className="flex min-h-11 items-center gap-3">
        <input
          {...props}
          ref={ref}
          id={ids.fieldId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={ids.describedBy}
          className="size-5 shrink-0 cursor-pointer accent-primary"
        />
        <label htmlFor={ids.fieldId} className="cursor-pointer">{label}</label>
      </div>
      {hint && <small id={ids.hintId} className="pl-8">{hint}</small>}
      {error && <small id={ids.errorId} role="alert" className="pl-8 text-danger">{error}</small>}
    </div>
  );
}
