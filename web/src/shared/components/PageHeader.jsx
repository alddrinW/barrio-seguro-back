import { cn } from '../lib/cn.js';

// Encabezado de pantalla: código de referencia, título (h1), descripción y acciones.
export function PageHeader({ code, title, description, actions, className }) {
  return (
    <header className={cn('mb-6 flex flex-wrap items-start justify-between gap-4', className)}>
      <div className="grid gap-1">
        {code && <span className="text-sm font-bold text-primary">{code}</span>}
        <h1 className="m-0">{title}</h1>
        {description && <p className="m-0 max-w-[60ch] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </header>
  );
}
