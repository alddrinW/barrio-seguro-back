import { Button } from '../../../shared/components/Button.jsx';
import { statusLabel } from '../data/adminRules.js';

function badgeClass(status) {
  if (status === 'activa') return 'bg-primary-soft text-primary';
  if (status === 'finalizada') return 'bg-neutral-soft text-muted';
  if (status === 'rechazada') return 'bg-danger-soft text-danger';
  return 'bg-warning-soft text-warning';
}

export default function WatchRequestTable({ requests, onAssign, onOpen }) {
  return (
    <div>
      {requests.map((request) => (
        <article key={request.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-4">
          <div>
            <strong>{request.id}</strong>
            <p className="m-0 text-sm text-muted">{request.range} · {request.detail}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className={`rounded-full px-2.5 py-1 text-sm ${badgeClass(request.status)}`}>
              {statusLabel(request.status)}
            </span>
            {request.status === 'pendiente' ? (
              <Button variant="secondary" onClick={() => onAssign(request.id)}>Asignar</Button>
            ) : (
              <Button variant="secondary" onClick={() => onOpen(request.id)}>Ver detalle</Button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
