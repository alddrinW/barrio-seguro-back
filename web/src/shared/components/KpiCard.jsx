import { Card } from './Card.jsx';
import { cn } from '../lib/cn.js';

// Indicador: valor grande, etiqueta y texto de apoyo (tendencia en palabras, no solo color).
export function KpiCard({ label, value, hint, icon: Icon, tone = 'neutral', className }) {
  const accent = { neutral: 'bg-primary-soft text-primary', success: 'bg-success-soft text-success', warning: 'bg-warning-soft text-warning', danger: 'bg-danger-soft text-danger' }[tone];
  return (
    <Card className={cn('flex items-start gap-4 p-4', className)}>
      {Icon && <span className={cn('grid size-11 shrink-0 place-items-center rounded-lg', accent)}><Icon size={22} aria-hidden="true" /></span>}
      <div className="grid gap-0.5">
        <p className="m-0 text-sm text-muted">{label}</p>
        <p className="m-0 text-2xl font-bold">{value}</p>
        {hint && <small>{hint}</small>}
      </div>
    </Card>
  );
}
