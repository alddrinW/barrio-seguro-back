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
    <div className="field">
      <label htmlFor={fieldId}>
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
        <small className="error-text" id={`${fieldId}-error`} role="alert">
          {error}
        </small>
      )}
    </div>
  );
}
