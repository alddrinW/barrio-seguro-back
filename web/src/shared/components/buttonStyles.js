import { cn } from '../lib/cn.js';

const base =
  'inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border border-transparent px-[18px] py-2.5 font-semibold no-underline disabled:cursor-not-allowed disabled:opacity-55';

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'border-primary bg-white text-primary',
  danger: 'bg-danger text-white',
};

// Estilo de botón para <button>, <Link> o <a>: <Link className={buttonStyles('primary')}>.
export function buttonStyles(variant = 'primary', className) {
  return cn(base, variants[variant], className);
}
