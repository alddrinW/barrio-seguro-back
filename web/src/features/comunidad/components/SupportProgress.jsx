// Avance de apoyos de una solicitud. `compact` es la versión de las filas de la lista.
export function SupportProgress({ current, goal, compact = false }) {
  const percent = goal ? Math.min(100, Math.round((current * 100) / goal)) : 0;
  const remaining = Math.max(0, goal - current);

  return (
    <div>
      <p className={compact ? 'mb-1 text-sm font-bold' : 'mb-3 text-2xl font-bold'}>
        {current} de {goal} apoyos
      </p>

      <div
        role="progressbar"
        aria-label="Avance de apoyos"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={current}
        className="h-2.5 overflow-hidden rounded-full bg-line"
      >
        <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
      </div>

      {!compact && (
        <p className="mt-2 mb-0 text-sm text-muted">
          {remaining === 0
            ? 'Meta alcanzada.'
            : `${remaining === 1 ? 'Falta 1 apoyo' : `Faltan ${remaining} apoyos`}.`}
        </p>
      )}
    </div>
  );
}
