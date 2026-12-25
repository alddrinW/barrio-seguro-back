import { cn } from '../../shared/lib/cn.js';

// Clases repetidas del módulo MOR-PART (sin CSS propio: ver DESIGN.md).
export const page = 'grid min-w-0 gap-4';
export const listColumns = 'grid items-start gap-4 grid-cols-[minmax(0,1fr)_320px] max-[1000px]:grid-cols-1';
export const detailColumns = 'grid items-start gap-4 grid-cols-[minmax(0,1fr)_340px] max-[1000px]:grid-cols-1';
export const note = 'm-0 text-sm text-muted';

// Botón de un grupo segmentado (Todos / Mi asistencia, Calendario / Lista).
export function segmentButton(active) {
  return cn(
    'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-[18px] font-semibold',
    active
      ? 'border-primary bg-primary text-white'
      : 'border-line bg-surface text-muted hover:bg-primary-soft',
  );
}
