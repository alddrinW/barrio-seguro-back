import { cn } from '../lib/cn.js';

export function Card({ children, className, ...props }) {
  return <section {...props} className={cn('rounded-xl border border-line bg-surface p-6', className)}>{children}</section>;
}
