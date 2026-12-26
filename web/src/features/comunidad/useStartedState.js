import { useEffect, useState } from 'react';

// Estado que empieza vacío (null) y toma `initial` justo después de montar la página.
// Sirve para las pantallas del visor que nacen con un modal abierto: no se monta un <dialog>
// ya abierto, que en desarrollo (StrictMode) el Modal compartido cierra al instante.
// `initial` debe ser estable (un valor simple o un objeto memorizado).
export function useStartedState(initial) {
  const [value, setValue] = useState(null);

  useEffect(() => {
    if (initial == null) return undefined;
    const timer = setTimeout(() => setValue(initial), 0);
    return () => clearTimeout(timer);
  }, [initial]);

  return [value, setValue];
}
