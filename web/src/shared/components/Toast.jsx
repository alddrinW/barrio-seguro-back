import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { IconButton } from './IconButton.jsx';
import { ToastContext } from './toastContext.js';
import { resolveDuration, toastReducer } from '../lib/toastQueue.js';
import { cn } from '../lib/cn.js';

const tones = {
  success: { icon: CheckCircle2, className: 'border-success bg-success-soft' },
  danger: { icon: XCircle, className: 'border-danger bg-danger-soft' },
  warning: { icon: AlertTriangle, className: 'border-warning-border bg-warning-soft' },
  neutral: { icon: Info, className: 'border-line bg-surface' },
};

function ToastItem({ toast, onDismiss }) {
  const { icon: Icon, className } = tones[toast.tone];
  useEffect(() => {
    if (!toast.duration) return undefined;
    const timer = setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss]);

  return (
    <div role={toast.tone === 'danger' ? 'alert' : 'status'} className={cn('flex w-[min(24rem,calc(100vw-2rem))] items-start gap-3 rounded-lg border p-3 shadow-dialog', className)}>
      <Icon size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
      <div className="grid flex-1 gap-0.5">
        <strong>{toast.title}</strong>
        {toast.message && <span className="text-sm">{toast.message}</span>}
      </div>
      <IconButton label="Cerrar aviso" icon={X} iconSize={18} onClick={() => onDismiss(toast.id)} className="-my-1 -mr-1" />
    </div>
  );
}

// Avisos temporales. Se muestran en la capa superior (popover) para quedar por encima de los modales.
export function ToastProvider({ children }) {
  const [toasts, dispatch] = useReducer(toastReducer, []);
  const counter = useRef(0);
  const regionRef = useRef(null);

  const dismiss = useCallback((id) => dispatch({ type: 'dismiss', id }), []);
  const clear = useCallback(() => dispatch({ type: 'clear' }), []);
  const show = useCallback(({ tone = 'neutral', title, message, duration }) => {
    counter.current += 1;
    dispatch({ type: 'add', toast: { id: counter.current, tone, title, message, duration: resolveDuration(tone, duration) } });
  }, []);

  useEffect(() => {
    const region = regionRef.current;
    if (!region?.showPopover) return;
    try {
      if (region.matches(':popover-open')) region.hidePopover();
      if (toasts.length) region.showPopover();
    } catch {
      // Sin soporte de popover: el aviso sigue visible con posición fija.
    }
  }, [toasts]);

  const api = useMemo(() => ({ show, dismiss, clear }), [show, dismiss, clear]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        ref={regionRef}
        popover="manual"
        role="region"
        aria-label="Notificaciones"
        className="fixed inset-auto right-4 bottom-4 m-0 grid gap-2 overflow-visible border-0 bg-transparent p-0"
      >
        {toasts.map((toast) => <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />)}
      </div>
    </ToastContext.Provider>
  );
}
