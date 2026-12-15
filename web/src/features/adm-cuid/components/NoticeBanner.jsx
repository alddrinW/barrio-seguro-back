import { Button } from '../../../shared/components/Button.jsx';

export default function NoticeBanner({
  tone = 'success',
  title,
  children,
  onDismiss,
}) {
  const palette = tone === 'error'
    ? 'border-[#f3c1bc] bg-danger-soft'
    : 'border-[#b7dfc6] bg-success-soft';

  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`mb-4 grid gap-2 rounded-xl border p-4 ${palette}`}>
      <strong className="text-lg">{title}</strong>
      <p className="m-0">{children}</p>
      {onDismiss && (
        <Button variant="secondary" onClick={onDismiss}>Ocultar aviso</Button>
      )}
    </div>
  );
}
