import { useId } from 'react';
export function Field({ label, hint, error, id, required, ...props }) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const describedBy = [hint && `${fieldId}-hint`, error && `${fieldId}-error`].filter(Boolean).join(' ') || undefined;
  return <div className="mb-4 grid gap-2"><label htmlFor={fieldId} className="font-semibold">{label}{required && ' *'}</label>
    <input {...props} id={fieldId} required={required} aria-invalid={error ? true : undefined} aria-describedby={describedBy}
      className="min-h-12 w-full rounded-lg border border-field px-3 py-2.5 text-ink aria-invalid:border-danger" />
    {hint && <small id={`${fieldId}-hint`}>{hint}</small>}
    {error && <small className="text-danger" id={`${fieldId}-error`}>{error}</small>}
  </div>;
}
