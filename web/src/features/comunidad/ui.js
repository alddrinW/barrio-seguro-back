import { cn } from '../../shared/lib/cn.js';

// Clases repetidas del módulo COMUNIDAD (sin CSS propio: ver DESIGN.md).
export const page = 'grid min-w-0 gap-4';
export const toolbar = 'flex flex-wrap items-end gap-3';

// Enlace con aspecto de botón de icono (el IconButton compartido es un <button>).
export const iconLink =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-primary no-underline hover:bg-canvas';

// Pestaña de la barra de Comunidad: 'active' | 'idle' | 'disabled'.
export function tabClass(kind) {
  return cn(
    'inline-flex min-h-12 items-center rounded-lg border px-[18px] font-semibold no-underline',
    kind === 'active' && 'border-primary bg-primary text-white',
    kind === 'idle' && 'border-line bg-surface text-ink hover:bg-canvas',
    kind === 'disabled' && 'border-line bg-surface text-muted',
  );
}

export const formColumns = 'grid items-start gap-4 grid-cols-2 max-[900px]:grid-cols-1';

// Botón de un grupo segmentado (Todas las solicitudes / Mis solicitudes).
export function segmentButton(active) {
  return cn(
    'inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border px-[18px] font-semibold',
    active
      ? 'border-primary bg-primary text-white'
      : 'border-line bg-surface text-ink hover:bg-canvas',
  );
}
