// Clases compartidas por las pantallas de MOR-MAP.
import { cn } from '../../shared/lib/cn.js';

// Caja blanca lateral (resultados, filtros y ficha).
export const panel = 'min-w-0 rounded-xl border border-line bg-surface p-4';

// Cabecera de los paneles de filtros y ficha.
export const panelHeader = 'flex items-center justify-between gap-2';
export const panelTitle = 'm-0 text-2xl focus-visible:outline-2 focus-visible:outline-offset-[3px]';
export const panelClose = 'grid size-11 cursor-pointer place-items-center rounded-lg bg-primary-soft text-primary';

// Color del texto/icono según la urgencia (crítica, importante, baja).
export const toneText = {
  critical: 'text-danger',
  important: 'text-important',
  low: 'text-primary',
};

export const toneBackground = {
  critical: 'bg-danger',
  important: 'bg-important',
  low: 'bg-primary',
};

// Icono cuadrado de un resultado o de la ficha.
export function resultIcon(tone, className) {
  return cn(
    'grid size-[46px] shrink-0 place-items-center rounded-lg bg-primary-soft text-primary',
    tone && toneText[tone],
    className,
  );
}
