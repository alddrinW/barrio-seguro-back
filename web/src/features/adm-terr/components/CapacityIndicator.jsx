import { AlertTriangle, CheckCircle2, OctagonAlert } from 'lucide-react';
import { capacityInfo } from '../data/mockSectors.js';
import { cn } from '../../../shared/lib/cn.js';

const levels = {
  normal: { icon: CheckCircle2, bar: 'fill-success', text: 'text-success' },
  atencion: { icon: AlertTriangle, bar: 'fill-warning-accent', text: 'text-warning-text' },
  lleno: { icon: OctagonAlert, bar: 'fill-danger', text: 'text-danger' },
  excedido: { icon: OctagonAlert, bar: 'fill-danger', text: 'text-danger' },
};

// Barra SVG con role="meter" + texto + ícono: la ocupación nunca depende solo del color.
export function CapacityIndicator({ occupied, capacity, name }) {
  const info = capacityInfo(occupied, capacity);
  const { icon: Icon, bar, text } = levels[info.level];
  const width = Math.min(100, info.percent);
  return (
    <div className="grid gap-1.5">
      <svg role="meter" aria-label={`Ocupación de ${name}`} aria-valuemin={0} aria-valuemax={capacity} aria-valuenow={occupied} aria-valuetext={`${info.text}. ${info.label}`} viewBox="0 0 100 8" preserveAspectRatio="none" className="h-2.5 w-full min-w-32 rounded-full">
        <rect width="100" height="8" className="fill-neutral-soft" />
        <rect width={width} height="8" className={bar} />
      </svg>
      <span className="text-sm">{info.text}</span>
      <span className={cn('inline-flex items-center gap-1 text-sm font-semibold', text)}><Icon size={14} aria-hidden="true" />{info.label}</span>
    </div>
  );
}
