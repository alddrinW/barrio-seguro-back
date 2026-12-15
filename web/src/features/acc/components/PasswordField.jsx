import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Campo de contraseña reutilizable con alternancia de visibilidad y validación visual.
 */
export default function PasswordField({
  label = 'Contraseña',
  hint,
  error,
  id,
  required = false,
  ...props
}) {
  const [visible, setVisible] = useState(false);
  const generatedId = useId();
  const fieldId = id || generatedId;
  const describedBy =
    [hint && `${fieldId}-hint`, error && `${fieldId}-error`]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className="mb-4 grid gap-2">
      <label htmlFor={fieldId} className="font-semibold">
        {label}
        {required && ' *'}
      </label>

      <div className="acc-password-wrap">
        <input
          {...props}
          id={fieldId}
          type={visible ? 'text' : 'password'}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="min-h-12 w-full rounded-lg border border-field bg-surface py-2.5 pr-[52px] pl-3 text-ink aria-invalid:border-danger"
        />

        <button
          type="button"
          className="acc-password-toggle"
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          aria-pressed={visible}
          onClick={() => setVisible((prev) => !prev)}
        >
          {visible ? (
            <EyeOff size={20} aria-hidden="true" />
          ) : (
            <Eye size={20} aria-hidden="true" />
          )}
        </button>
      </div>

      {hint && <small id={`${fieldId}-hint`}>{hint}</small>}
      {error && (
        <small className="text-danger" id={`${fieldId}-error`} role="alert">
          {error}
        </small>
      )}
    </div>
  );
}
