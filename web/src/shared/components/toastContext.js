import { createContext, useContext } from 'react';

export const ToastContext = createContext(null);

// show({ tone: 'success' | 'danger' | 'warning' | 'neutral', title, message, duration })
export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error('useToast debe usarse dentro de <ToastProvider>.');
  return value;
}
