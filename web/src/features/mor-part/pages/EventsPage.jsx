import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CalendarDays, List } from 'lucide-react';

import { Button } from '../../../shared/components/Button.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { Card } from '../../../shared/components/Card.jsx';
import { addMonths } from '../../../shared/lib/calendar.js';
import { getResidentPath } from '../../../app/navigation/residentNavigation.js';

import EventCalendar from '../components/EventCalendar.jsx';
import EventList from '../components/EventList.jsx';
import CancelAttendanceModal from '../modals/CancelAttendanceModal.jsx';
import EventDetailPage from './EventDetailPage.jsx';

import {
    INITIAL_MONTH,
    getEventById,
    getEventsOfMonth,
    mockEvents,
    sortEvents,
} from '../data/mockEvents.js';
import { listColumns, note, page, segmentButton } from '../ui.js';

export default function EventsPage() {
    const [params] = useSearchParams();
    const [attendingIds, setAttendingIds] = useState([]);
    const [scope, setScope] = useState('todos'); // todos | mis
    const [view, setView] = useState('calendario'); // calendario | lista
    const [cursor, setCursor] = useState(INITIAL_MONTH);
    const [confirmedNoticeId, setConfirmedNoticeId] = useState(null);
    const [cancelOpen, setCancelOpen] = useState(false);

    const eventId = params.get('evento');
    const event = eventId ? getEventById(eventId) : null;

    function shiftMonth(delta) {
        setCursor(({ year, month }) => {
            const next = addMonths(year, month, delta);
            return { year: next.year, month: next.monthIndex };
        });
    }

    function confirmAttendance(id) {
        setAttendingIds((previous) =>
            previous.includes(id) ? previous : [...previous, id]
        );
        setConfirmedNoticeId(id);
    }

    function confirmCancel() {
        setAttendingIds((previous) => previous.filter((id) => id !== event.id));
        setConfirmedNoticeId(null);
        setCancelOpen(false);
    }

    // Detalle de un evento que no existe.
    if (eventId && !event) {
        return (
            <section className={page}>
                <h1 className="m-0">Detalle del evento</h1>

                <Card>
                    <p>No encontramos este evento.</p>
                    <Link
                        to={getResidentPath('eventos')}
                        className={buttonStyles('primary')}
                    >
                        Volver a eventos
                    </Link>
                </Card>
            </section>
        );
    }

    // Pantallas 17, 18, 32 y 32A.
    if (event) {
        return (
            <>
                <EventDetailPage
                    event={event}
                    attending={attendingIds.includes(event.id)}
                    showNotice={confirmedNoticeId === event.id}
                    onConfirm={() => confirmAttendance(event.id)}
                    onRequestCancel={() => setCancelOpen(true)}
                    onDismissNotice={() => setConfirmedNoticeId(null)}
                />

                <CancelAttendanceModal
                    open={cancelOpen}
                    onClose={() => setCancelOpen(false)}
                    onConfirm={confirmCancel}
                />
            </>
        );
    }

    // Pantallas 16, 16A y 33.
    const scoped =
        scope === 'mis'
            ? mockEvents.filter((item) => attendingIds.includes(item.id))
            : mockEvents;

    const monthEvents = getEventsOfMonth(scoped, cursor.year, cursor.month);
    const panelTitle = scope === 'mis' ? 'Mis eventos' : 'Eventos del mes';

    const emptyMessage =
        scope === 'mis'
            ? 'Aún no confirmas asistencia a ningún evento.'
            : 'No hay eventos programados este mes.';

    const emptyAction =
        scope === 'mis' ? (
            <Button variant="secondary" onClick={() => setScope('todos')}>
                Ver todos los eventos
            </Button>
        ) : null;

    return (
        <section className={page} aria-labelledby="mor-part-events-heading">
            <h1 id="mor-part-events-heading" className="m-0">
                Eventos comunitarios
            </h1>

            <div className="flex flex-wrap justify-between gap-3">
                <div
                    className="inline-flex flex-wrap gap-2"
                    role="group"
                    aria-label="Filtrar eventos"
                >
                    <button
                        type="button"
                        aria-pressed={scope === 'todos'}
                        className={segmentButton(scope === 'todos')}
                        onClick={() => setScope('todos')}
                    >
                        Todos los eventos
                    </button>

                    <button
                        type="button"
                        aria-pressed={scope === 'mis'}
                        className={segmentButton(scope === 'mis')}
                        onClick={() => setScope('mis')}
                    >
                        Mi asistencia
                        {attendingIds.length > 0 ? ` (${attendingIds.length})` : ''}
                    </button>
                </div>

                <div
                    className="inline-flex flex-wrap gap-2"
                    role="group"
                    aria-label="Tipo de vista"
                >
                    <button
                        type="button"
                        aria-pressed={view === 'calendario'}
                        className={segmentButton(view === 'calendario')}
                        onClick={() => setView('calendario')}
                    >
                        <CalendarDays size={20} aria-hidden="true" />
                        Calendario
                    </button>

                    <button
                        type="button"
                        aria-pressed={view === 'lista'}
                        className={segmentButton(view === 'lista')}
                        onClick={() => setView('lista')}
                    >
                        <List size={20} aria-hidden="true" />
                        Lista
                    </button>
                </div>
            </div>

            {view === 'calendario' ? (
                <div className={listColumns}>
                    <Card>
                        <EventCalendar
                            year={cursor.year}
                            month={cursor.month}
                            events={monthEvents}
                            attendingIds={attendingIds}
                            onPrevious={() => shiftMonth(-1)}
                            onNext={() => shiftMonth(1)}
                        />
                    </Card>

                    <Card aria-labelledby="mor-part-side-title">
                        <h2 id="mor-part-side-title">{panelTitle}</h2>

                        <EventList
                            events={monthEvents}
                            attendingIds={attendingIds}
                            emptyMessage={emptyMessage}
                            emptyAction={emptyAction}
                        />
                    </Card>
                </div>
            ) : (
                <EventList
                    events={sortEvents(scoped)}
                    attendingIds={attendingIds}
                    emptyMessage={emptyMessage}
                    emptyAction={emptyAction}
                />
            )}

            <p className={note}>
                Datos de demostración. No se publican eventos ni asistencias reales.
            </p>
        </section>
    );
}