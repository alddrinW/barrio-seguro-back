// Cola de avisos (toasts). Reducer puro.

export const MAX_TOASTS = 4;
export const DEFAULT_DURATION = 7000;

export function toastReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const next = [...state, action.toast];
      return next.length > MAX_TOASTS ? next.slice(next.length - MAX_TOASTS) : next;
    }
    case 'dismiss':
      return state.filter((toast) => toast.id !== action.id);
    case 'clear':
      return [];
    default:
      return state;
  }
}

// Los errores no se cierran solos: la persona debe poder leerlos con calma.
export function resolveDuration(tone, duration) {
  if (typeof duration === 'number') return duration;
  return tone === 'danger' ? 0 : DEFAULT_DURATION;
}
