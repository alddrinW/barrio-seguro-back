import { useId } from 'react';
import { cn } from '../lib/cn.js';

// PROVISIONAL: selector de nivel de acceso (por ejemplo, rol o alcance) con tarjetas de opción.
// Se confirma su diseño con el líder; la API puede cambiar. options: [{ value, label, description, icon? }].
export function AccessSelector({ legend, options, value, onChange, name, className }) {
  const groupId = useId();
  return (
    <fieldset className={cn('m-0 grid gap-3 border-0 p-0', className)}>
      <legend className="mb-1 font-semibold">{legend}</legend>
      {options.map((option) => {
        const optionId = `${groupId}-${option.value}`;
        const checked = value === option.value;
        const Icon = option.icon;
        return (
          <label key={option.value} htmlFor={optionId} className={cn('flex min-h-18 cursor-pointer items-start gap-3 rounded-xl border p-3', checked ? 'border-primary bg-primary-soft' : 'border-line bg-surface hover:bg-canvas')}>
            <input id={optionId} type="radio" name={name || groupId} value={option.value} checked={checked} onChange={() => onChange?.(option.value)} className="mt-1 size-5 shrink-0 accent-primary" />
            {Icon && <Icon size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />}
            <span className="grid gap-0.5"><strong>{option.label}</strong><small className="text-muted">{option.description}</small></span>
          </label>
        );
      })}
    </fieldset>
  );
}
