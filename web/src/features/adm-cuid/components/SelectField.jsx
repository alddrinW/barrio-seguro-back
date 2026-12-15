export default function SelectField({
  id,
  label,
  value,
  options,
  error,
  required = false,
  onChange,
}) {
  const errorId = `${id}-error`;

  return (
    <div className="mb-4 grid gap-2">
      <label htmlFor={id} className="font-semibold">
        {label}{required ? ' *' : ''}
      </label>
      <select
        id={id}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="min-h-12 w-full rounded-lg border border-field bg-surface px-3 py-2.5 text-ink aria-invalid:border-danger"
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
      {error && <small className="text-danger" id={errorId}>{error}</small>}
    </div>
  );
}
