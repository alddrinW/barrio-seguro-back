import { cn } from '../lib/cn.js';

const tones = {
  neutral: 'bg-neutral-soft',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
};

export function Status({ children, tone = 'neutral', className }) {
  return <span className={cn('inline-block rounded-full px-2.5 py-1 text-sm', tones[tone], className)}>{children}</span>;
}
export function Loading({ message = 'Cargando…' }) { return <p role="status" className="p-4">{message}</p>; }
export function Empty({ title = 'No hay resultados', children }) { return <section className="p-4"><h2>{title}</h2>{children}</section>; }
export function ErrorMessage({ children }) { return <p role="alert" className="p-4 text-danger">{children}</p>; }
