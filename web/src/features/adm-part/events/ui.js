import { cn } from '../../../shared/lib/cn.js';

// Clases repetidas de ADM-PART eventos (sin CSS propio: ver DESIGN.md).
export const stack = 'grid gap-4';
export const toolbar = 'flex flex-wrap items-end gap-3';
export const formColumns = 'grid items-start gap-4 grid-cols-2 max-[900px]:grid-cols-1';
export const pairColumns = 'grid gap-x-4 grid-cols-2 max-[600px]:grid-cols-1';
export const twoCards = 'grid items-start gap-4 grid-cols-2 max-[900px]:grid-cols-1';

// Enlace con aspecto de botón de icono (el IconButton compartido es un <button>).
export const iconLink =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-primary no-underline hover:bg-canvas';

// Botón de un grupo segmentado (Calendario / Lista).
export function segmentButton(active) {
  return cn(
    'inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border px-[18px] font-semibold',
    active
      ? 'border-primary bg-primary text-white'
      : 'border-line bg-surface text-ink hover:bg-canvas',
  );
}
