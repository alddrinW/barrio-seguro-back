export default function ConsentField({
  id,
  checked,
  onChange,
  error,
  children,
}) {
  return (
    <div className="field">
      <label className="mor-cuid-consent" htmlFor={id}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={onChange}
        />
        <span>{children}</span>
      </label>

      {error && (
        <small className="error-text" id={`${id}-error`}>
          {error}
        </small>
      )}
    </div>
  );
}
