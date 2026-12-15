import { useId } from 'react';
export function Field({ label, hint, error, id, required, ...props }) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const describedBy = [hint && `${fieldId}-hint`, error && `${fieldId}-error`].filter(Boolean).join(' ') || undefined;
  return <div className="field"><label htmlFor={fieldId}>{label}{required && ' *'}</label>
    <input {...props} id={fieldId} required={required} aria-invalid={error ? true : undefined} aria-describedby={describedBy} />
    {hint && <small id={`${fieldId}-hint`}>{hint}</small>}
    {error && <small className="error-text" id={`${fieldId}-error`}>{error}</small>}
  </div>;
}
