import { Link, useSearchParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { PollStatusBadge } from '../components/PollStatusBadge.jsx';
import { VoteResults } from '../components/VoteResults.jsx';
import { getPollById, getPollResults } from '../data/mockPolls.js';
import { iconLink, page } from '../ui.js';

// COMUNIDAD 45 · Resultados de votaciones. La consulta se elige con ?poll=<id> (por defecto, la Novena).
export default function PollResultsPage({ pollsHref = '?pantalla=43' }) {
  const [params] = useSearchParams();
  const poll = getPollById(params.get('poll') ?? 'poll-5');
  const results = poll ? getPollResults(poll) : null;

  return (
    <section className={page} aria-labelledby="comunidad-results-heading">
      <h1 id="comunidad-results-heading" className="m-0">Resultados de la votación</h1>

      <div>
        <Link to={pollsHref} aria-label="Volver a votaciones" className={iconLink}>
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
      </div>

      {results ? (
        <Card>
          <div className="mb-1 flex flex-wrap items-start justify-between gap-3">
            <h2 className="m-0 text-xl">{poll.title}</h2>
            <PollStatusBadge status={poll.status} />
          </div>
          <p className="mb-4 text-sm text-muted">{poll.resultLabel}</p>

          <VoteResults results={results} />
        </Card>
      ) : (
        <Card>
          <p className="m-0 text-muted">Esta votación no tiene resultados disponibles.</p>
        </Card>
      )}
    </section>
  );
}
