import { cn } from '../lib/cn.js';

const variants = {
  ghost: 'bg-transparent text-muted hover:bg-canvas',
  soft: 'bg-primary-soft text-primary',
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'border-line bg-surface text-ink hover:bg-canvas',
  danger: 'bg-danger text-white hover:brightness-90',
};

const sizes = { md: 'size-11', lg: 'size-12' };

// Botón que solo muestra un ícono. `label` es obligatorio: es el nombre accesible.
export function IconButton({ label, icon: Icon, variant = 'ghost', size = 'md', iconSize = 20, type = 'button', className, ...props }) {
  return (
    <button
      {...props}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent disabled:cursor-not-allowed disabled:opacity-55',
        sizes[size],
        variants[variant],
        className,
      )}
    >
      <Icon size={iconSize} aria-hidden="true" />
    </button>
  );
}
