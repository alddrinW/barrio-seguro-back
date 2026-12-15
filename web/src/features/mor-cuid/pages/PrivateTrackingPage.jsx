import { useState } from 'react';

import { Button } from '../../../shared/components/Button.jsx';
import { Empty } from '../../../shared/components/Feedback.jsx';
import NoticeBanner from '../components/NoticeBanner.jsx';
import WatchTimeline from '../components/WatchTimeline.jsx';
import ManageAccessModal from '../modals/ManageAccessModal.jsx';
import RevokeAccessModal from '../modals/RevokeAccessModal.jsx';
import InspectionDetailModal from '../modals/InspectionDetailModal.jsx';
import {
  accessSentence,
  statusLabel,
  trackingSummary,
} from '../data/watchFormat.js';

export default function PrivateTrackingPage({
  request,
  notice,
  onDismissNotice,
  onBack,
  onRevoke,
}) {
  const [accessOpen, setAccessOpen] = useState(false);
  const [personToRevoke, setPersonToRevoke] = useState(null);
  const [visit, setVisit] = useState(null);

  if (!request) {
    return (
      <div className="mor-cuid">
        <Empty title="No encontramos ese seguimiento">
          <p>El registro de ejemplo no está en esta pantalla.</p>
          <Button onClick={onBack}>Volver a Cuidar mi hogar</Button>
        </Empty>
      </div>
    );
  }

  const finished = request.status === 'finalizada';
  const visits = request.visits || [];

  return (
    <div className="mor-cuid">
      <header className="mor-cuid-heading">
        <h1>Seguimiento privado</h1>
        <p>Solo tú y las personas autorizadas pueden abrir este seguimiento.</p>
      </header>

      {notice && (
        <NoticeBanner
          tone={notice.tone}
          title={notice.title}
          onDismiss={onDismissNotice}
        >
          {notice.body}
        </NoticeBanner>
      )}

      <div className="mor-cuid-stack">
        <section className="card mor-cuid-card">
          <h2>{request.id} · {statusLabel(request.status)}</h2>
          <p>{trackingSummary(request)}</p>
        </section>

        <section className="card mor-cuid-card" aria-labelledby="historial-titulo">
          <h2 id="historial-titulo">
            {finished ? 'Historial finalizado' : 'Historial de la solicitud'}
          </h2>
          <WatchTimeline request={request} />
        </section>

        <section className="card mor-cuid-card">
          <h2>Visitas y permisos</h2>

          {visits.length === 0 ? (
            <p>
              Aún no hay visitas. Las notas y fotos solo se muestran con permiso.
              {' '}
              {accessSentence(request)}.
            </p>
          ) : (
            visits.map((item) => (
              <button
                key={item.id}
                type="button"
                className="mor-cuid-visit-button"
                onClick={() => setVisit(item)}
              >
                <span className="mor-cuid-visit-copy">
                  <strong>{item.dateLabel} · {item.author}</strong>
                  <span>{item.summary}</span>
                </span>
              </button>
            ))
          )}

          <div className="mor-cuid-actions">
            <Button variant="secondary" onClick={() => setAccessOpen(true)}>
              Gestionar acceso
            </Button>
            <Button variant="secondary" onClick={onBack}>
              Volver a mis registros
            </Button>
          </div>
        </section>
      </div>

      <ManageAccessModal
        open={accessOpen}
        request={request}
        onClose={() => setAccessOpen(false)}
        onRevoke={(person) => {
          setAccessOpen(false);
          setPersonToRevoke(person);
        }}
      />

      <RevokeAccessModal
        open={personToRevoke !== null}
        person={personToRevoke}
        onClose={() => setPersonToRevoke(null)}
        onConfirm={() => {
          if (personToRevoke) onRevoke(personToRevoke.id);
          setPersonToRevoke(null);
        }}
      />

      <InspectionDetailModal
        open={visit !== null}
        visit={visit}
        onClose={() => setVisit(null)}
      />

      <p className="mor-cuid-demo-note">
        Datos de demostración. Retirar el acceso solo cambia esta pantalla.
      </p>
    </div>
  );
}
