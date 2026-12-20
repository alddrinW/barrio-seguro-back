export default function NoticeBanner({
  tone = 'success',
  title,
  children,
  onDismiss,
}) {
  return (
    <div
      className={`mor-cuid-notice mor-cuid-notice--${tone}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <strong>{title}</strong>
      <p>{children}</p>

      {onDismiss && (
        <button
          type="button"
          className="button button--secondary"
          onClick={onDismiss}
        >
          Ocultar aviso
        </button>
      )}
    </div>
  );
}
