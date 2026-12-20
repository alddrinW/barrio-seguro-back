import { Status } from '../../../shared/components/Feedback.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import {
  requestMeta,
  statusLabel,
  statusTone,
} from '../data/watchFormat.js';

export default function WatchRequestCard({ request, onOpen }) {
  const finished = request.status === 'finalizada';

  return (
    <article className="mor-cuid-record">
      <button
        type="button"
        className="mor-cuid-record-main"
        onClick={() => onOpen(request.id)}
      >
        <strong>{request.id} · {request.homeName}</strong>
        <span className="muted">{requestMeta(request)}</span>
      </button>

      <div className="mor-cuid-record-side">
        <Status tone={statusTone(request.status)}>
          {statusLabel(request.status)}
        </Status>

        {!finished && (
          <Button
            variant="secondary"
            onClick={() => onOpen(request.id)}
          >
            Ver seguimiento
          </Button>
        )}
      </div>
    </article>
  );
}
