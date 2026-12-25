import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { FieldShell } from './FieldShell.jsx';
import { IconButton } from './IconButton.jsx';
import { controlClass, useFieldIds } from './fieldUtils.js';
import { cn } from '../lib/cn.js';

// Campo de contraseña con botón para mostrar u ocultar. Pasar `autoComplete`
// ("current-password" o "new-password") según el formulario.
export function PasswordField({ label = 'Contraseña', hint, error, id, required = false, className, ...props }) {
  const [visible, setVisible] = useState(false);
  const ids = useFieldIds({ id, hint, error });

  return (
    <FieldShell label={label} required={required} hint={hint} error={error} ids={ids}>
      <div className="relative">
        <input
          {...props}
          id={ids.fieldId}
          type={visible ? 'text' : 'password'}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={ids.describedBy}
          className={cn(controlClass, 'pr-14', className)}
        />
        <IconButton
          label="Mostrar contraseña"
          icon={visible ? EyeOff : Eye}
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
          className="absolute top-1/2 right-0.5 -translate-y-1/2"
        />
      </div>
    </FieldShell>
  );
}
