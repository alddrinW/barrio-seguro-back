import { Loader2 } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { buttonStyles } from './buttonStyles.js';

const tones = {
  neutral: 'bg-neutral-soft',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
};

// `icon` es opcional: el color nunca es la única señal, se acompaña de texto o ícono.
export function Status({ children, tone = 'neutral', icon: Icon, className }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm', tones[tone], className)}>
      {Icon && <Icon size={14} aria-hidden="true" />}
      {children}
    </span>
  );
}

export function Loading({ message = 'Cargando…' }) {
  return (
    <p role="status" className="flex items-center gap-2 p-4">
      <Loader2 size={18} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
      {message}
    </p>
  );
}

export function Empty({ title = 'No hay resultados', children, action }) {
  return (
    <section className="p-4">
      <h2>{title}</h2>
      {children}
      {action && <div className="mt-3">{action}</div>}
    </section>
  );
}

export function ErrorMessage({ children, onRetry }) {
  return (
    <div role="alert" className="grid justify-items-start gap-3 p-4 text-danger">
      <p>{children}</p>
      {onRetry && <button type="button" onClick={onRetry} className={buttonStyles('secondary')}>Reintentar</button>}
    </div>
  );
}
