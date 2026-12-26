import { cn } from '../../../shared/lib/cn.js';

const votesText = (count) => `${count} ${count === 1 ? 'voto' : 'votos'}`;

// Resultados agregados con barras de progreso. `results` viene de getPollResults().
export function VoteResults({ results }) {
  return (
    <div>
      <p className="mb-4 text-2xl font-bold">{votesText(results.total)}</p>

      <ul className="m-0 grid list-none gap-5 p-0">
        {results.rows.map((row) => (
          <li key={row.id}>
            <div className="mb-1 flex flex-wrap justify-between gap-3">
              <strong>{row.label}</strong>
              <span className="font-semibold text-primary">
                {votesText(row.votes)} · {row.percent}%
              </span>
            </div>

            <div aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-line">
              <div
                className={cn('h-full rounded-full', row.top ? 'bg-primary' : 'bg-primary/60')}
                style={{ width: `${row.percent}%` }}
              />
            </div>

            {row.top && (
              <small className="mt-1 block font-semibold text-success">Opción más votada</small>
            )}
          </li>
        ))}
      </ul>

      <p className="mt-8 mb-0 text-sm text-muted">
        Resultados agregados; no se publican votos individuales.
      </p>
    </div>
  );
}
