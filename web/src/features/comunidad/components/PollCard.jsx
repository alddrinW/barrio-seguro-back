import { Link } from 'react-router';

import { Button } from '../../../shared/components/Button.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { Card } from '../../../shared/components/Card.jsx';
import { canVote } from '../data/mockPolls.js';
import { PollStatusBadge } from './PollStatusBadge.jsx';

// La acción depende del estado: Participar, Voto registrado, Ver resultados o No disponible.
export function PollCard({ poll, onParticipate, resultsHref }) {
  let action;

  if (poll.status === 'cerrada') {
    action = (
      <Link to={resultsHref} className={buttonStyles('secondary')}>
        Ver resultados
      </Link>
    );
  } else if (poll.status === 'anulada') {
    action = <Button variant="secondary" disabled>No disponible</Button>;
  } else if (canVote(poll)) {
    action = <Button onClick={onParticipate}>Participar</Button>;
  } else {
    action = <Button variant="secondary" disabled>Voto registrado</Button>;
  }

  return (
    <Card className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 p-4 max-[600px]:grid-cols-1">
      <div className="min-w-0">
        <h2 className="mb-1 text-lg">{poll.title}</h2>
        <p className="mb-2 text-muted">{poll.description}</p>
        <small>
          Cierre: {poll.closes} · {poll.note}
        </small>
      </div>

      <div className="flex flex-col items-end justify-between gap-3 max-[600px]:items-start">
        <PollStatusBadge status={poll.status} />
        {action}
      </div>
    </Card>
  );
}
