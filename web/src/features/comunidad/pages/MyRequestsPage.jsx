import { useState } from 'react';
import { Link } from 'react-router';
import { Eye, Plus } from 'lucide-react';

import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { Card } from '../../../shared/components/Card.jsx';
import { Select } from '../../../shared/components/Select.jsx';
import { CommunityTabs } from '../components/CommunityTabs.jsx';
import { ListState } from '../components/ListState.jsx';
import { RequestStatusBadge } from '../components/RequestStatusBadge.jsx';
import { SupportProgress } from '../components/SupportProgress.jsx';
import { STATUS_OPTIONS, filterRequests, mockRequests } from '../data/mockInfrastructure.js';
import { iconLink, page, segmentButton } from '../ui.js';

function RequestRow({ request }) {
  return (
    <Card className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto_auto] items-center gap-4 p-4 max-[800px]:grid-cols-1">
      <div className="min-w-0">
        <strong>{request.title}</strong>
        <small className="block">{request.category}</small>
      </div>

      <SupportProgress compact current={request.supports.current} goal={request.supports.goal} />

      <RequestStatusBadge status={request.status} />

      <Link
        to={`?pantalla=47&solicitud=${request.id}`}
        aria-label={`Ver ${request.title}`}
        className={iconLink}
      >
        <Eye size={20} aria-hidden="true" />
      </Link>
    </Card>
  );
}

// COMUNIDAD SOL · Mis solicitudes y SOL-A · Todas las solicitudes (la misma página con otro alcance).
// `initialScope`: 'mine' | 'all'.
export default function MyRequestsPage({
  state = 'ready',
  initialScope = 'mine',
  newHref = '?pantalla=46',
}) {
  const [scope, setScope] = useState(initialScope);
  const [status, setStatus] = useState('');

  const rows = state === 'ready' ? filterRequests(mockRequests, { scope, status }) : [];

  return (
    <section className={page} aria-labelledby="comunidad-requests-heading">
      <h1 id="comunidad-requests-heading" className="m-0">
        {scope === 'mine' ? 'Mis solicitudes de obra' : 'Solicitudes de obra'}
      </h1>

      <CommunityTabs active="solicitudes" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-2" role="group" aria-label="Alcance de las solicitudes">
          <button type="button" aria-pressed={scope === 'all'} className={segmentButton(scope === 'all')} onClick={() => setScope('all')}>
            Todas las solicitudes
          </button>
          <button type="button" aria-pressed={scope === 'mine'} className={segmentButton(scope === 'mine')} onClick={() => setScope('mine')}>
            Mis solicitudes
          </button>
        </div>

        <Link to={newHref} className={buttonStyles('primary')}>
          <Plus size={18} aria-hidden="true" />
          Nueva solicitud
        </Link>
      </div>

      <Select
        label="Estado"
        placeholder="Todos"
        options={STATUS_OPTIONS}
        value={status}
        onChange={(event) => setStatus(event.target.value)}
        className="mb-0 w-64"
      />

      {rows.length > 0 ? (
        <ul className="m-0 grid list-none gap-3 p-0">
          {rows.map((request) => (
            <li key={request.id}>
              <RequestRow request={request} />
            </li>
          ))}
        </ul>
      ) : (
        <ListState
          state={state === 'ready' ? 'empty' : state}
          loadingText="Cargando solicitudes…"
          errorText="No pudimos cargar las solicitudes. Intenta de nuevo."
          emptyText={
            scope === 'mine' && !status
              ? 'Aún no tienes solicitudes. Crea la primera con «Nueva solicitud».'
              : 'No hay solicitudes con estos filtros.'
          }
        />
      )}

      <p className="m-0 text-sm text-muted">Datos de demostración. No se publican solicitudes reales.</p>
    </section>
  );
}
