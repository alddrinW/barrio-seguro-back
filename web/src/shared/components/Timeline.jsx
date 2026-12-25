import { cn } from '../lib/cn.js';

const dots = { neutral: 'bg-muted', success: 'bg-success', warning: 'bg-warning-accent', danger: 'bg-danger', info: 'bg-primary' };

// items: [{ id, title, time, description?, tone? }]. Lista ordenada: el orden importa.
export function Timeline({ items, label, className }) {
  return (
    <ol aria-label={label} className={cn('m-0 grid list-none gap-0 p-0', className)}>
      {items.map((item, index) => (
        <li key={item.id} className="relative grid grid-cols-[1.5rem_1fr] gap-3 pb-5 last:pb-0">
          <span aria-hidden="true" className="relative grid justify-items-center">
            <span className={cn('mt-1.5 size-3 rounded-full', dots[item.tone ?? 'neutral'])} />
            {index < items.length - 1 && <span className="absolute top-5 -bottom-5 w-0.5 bg-line" />}
          </span>
          <div className="grid gap-0.5">
            <strong>{item.title}</strong>
            <small className="text-muted">{item.time}</small>
            {item.description && <p className="m-0">{item.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
