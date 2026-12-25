import { useId } from 'react';

// Clases del control (input, select, textarea) compartidas por los campos del UI Kit.
export const controlClass =
  'min-h-12 w-full rounded-lg border border-field bg-surface px-3 py-2.5 text-ink aria-invalid:border-danger disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted';

// Ids para enlazar etiqueta, ayuda y error con el control (aria-describedby).
export function useFieldIds({ id, hint, error }) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  return { fieldId, hintId, errorId, describedBy };
}
