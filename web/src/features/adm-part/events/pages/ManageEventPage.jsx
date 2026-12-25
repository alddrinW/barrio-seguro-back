import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Bell, CheckCircle2, Pencil, ShieldCheck, Users, X } from 'lucide-react';

import { Button } from '../../../../shared/components/Button.jsx';
import { buttonStyles } from '../../../../shared/components/buttonStyles.js';
import { Card } from '../../../../shared/components/Card.jsx';
import { Status } from '../../../../shared/components/Feedback.jsx';
import { KpiCard } from '../../../../shared/components/KpiCard.jsx';
import { PageHeader } from '../../../../shared/components/PageHeader.jsx';
import { Timeline } from '../../../../shared/components/Timeline.jsx';
import { AttendeeTable } from '../components/AttendeeTable.jsx';
import { EventStatusBadge } from '../components/EventStatusBadge.jsx';
import { CancelEventModal } from '../modals/CancelEventModal.jsx';
import { ChangeEventStatusModal } from '../modals/ChangeEventStatusModal.jsx';
import { adminEvents, formatRange } from '../data/mockAdminEvents.js';
import { iconLink, stack, twoCards } from '../ui.js';

const event = adminEvents[0];

// ADM-PART 19 · Administrar evento (+ 19A cambiar estado, 19B cancelar).
// `initialModal`: 'status' | 'cancel'.
export default function ManageEventPage({
  state = 'ready',
  initialModal = null,
  listHref = '?pantalla=16',
  editHref = '?pantalla=18',
}) {
  const [changingStatus, setChangingStatus] = useState(initialModal === 'status');
  const [cancelling, setCancelling] = useState(initialModal === 'cancel');

  const sector = event.sector.charAt(0).toUpperCase() + event.sector.slice(1);

  return (
    <div className={stack}>
      <PageHeader code="ADM-PART 19" title="Administrar evento" className="mb-0" />

      <div>
        <Link to={listHref} aria-label="Volver a eventos" className={iconLink}>
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
      </div>

      <Card className="flex flex-wrap items-start justify-between gap-3 p-4">
        <div>
          <h2 className="mb-1">{event.title}</h2>
          <p className="m-0 text-sm text-muted">
            {event.id} · {formatRange(event)} · {event.place}, sector {sector}
          </p>
          <p className="mt-1 mb-0">{event.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Status tone="success" icon={CheckCircle2}>Publicado</Status>
          <EventStatusBadge status={event.status} />
        </div>
      </Card>

      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(13rem,1fr))]">
        <KpiCard label="Confirmados / cupo" value={`${event.enrolled} / ${event.capacity}`} icon={Users} />
        <KpiCard label="Organizador" value={event.organizer} icon={ShieldCheck} />
        <KpiCard label="Recordatorio a inscritos" value={event.reminderDate} icon={Bell} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to={editHref} className={buttonStyles('primary')}>
          <Pencil size={18} aria-hidden="true" />
          Editar evento
        </Link>
        <Button variant="secondary" onClick={() => setChangingStatus(true)}>Cambiar estado</Button>
        <Button variant="secondary" onClick={() => setCancelling(true)}>
          <X size={18} aria-hidden="true" />
          Cancelar evento
        </Button>
      </div>

      <div className={twoCards}>
        <Card>
          <h2 className="mb-1">Participantes confirmados</h2>
          <small className="mb-4 block">Solo personal autorizado</small>
          <AttendeeTable attendees={event.attendees} total={event.enrolled} state={state} />
        </Card>

        <Card>
          <h2>Historial del evento</h2>
          <Timeline label="Historial del evento" items={event.history} />
        </Card>
      </div>

      <ChangeEventStatusModal open={changingStatus} onClose={() => setChangingStatus(false)} event={event} />
      <CancelEventModal open={cancelling} onClose={() => setCancelling(false)} event={event} />
    </div>
  );
}
