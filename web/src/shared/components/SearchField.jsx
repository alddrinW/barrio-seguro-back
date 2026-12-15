import { Search, X } from 'lucide-react';
import { useId } from 'react';
import { IconButton } from './IconButton.jsx';
import { controlClass } from './fieldUtils.js';
import { cn } from '../lib/cn.js';

// Búsqueda controlada. La etiqueta existe para lectores de pantalla (`srLabel`).
export function SearchField({ value, onChange, label = 'Buscar', placeholder = 'Buscar', className, ...props }) {
  const id = useId();
  return (
    <div role="search" className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <Search size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
      <input
        {...props}
        id={id}
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange?.(event.target.value)}
        className={cn(controlClass, 'pr-12 pl-10 [&::-webkit-search-cancel-button]:hidden')}
      />
      {value && (
        <IconButton
          label="Borrar búsqueda"
          icon={X}
          iconSize={18}
          onClick={() => onChange?.('')}
          className="absolute top-1/2 right-0.5 -translate-y-1/2"
        />
      )}
    </div>
  );
}
