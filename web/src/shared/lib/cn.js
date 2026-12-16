import { twMerge } from 'tailwind-merge';

// Une clases condicionales y resuelve conflictos de Tailwind:
// la última clase gana (p. ej. 'min-h-12' + 'min-h-[52px]' → 'min-h-[52px]').
export function cn(...classes) {
  return twMerge(classes.filter(Boolean).join(' '));
}
