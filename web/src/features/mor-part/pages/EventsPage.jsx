import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CalendarDays, List } from 'lucide-react';

import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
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

import '../styles/mor-part.css';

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
            const next = new Date(year, month + delta, 1);
            return { year: next.getFullYear(), month: next.getMonth() };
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
            <section className="mor-part-page">
                <h1>Detalle del evento</h1>

                <Card>
                    <p>No encontramos este evento.</p>
                    <Link to={getResidentPath('eventos')} className="button button--primary">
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
        <section className="mor-part-page" aria-labelledby="mor-part-events-heading">
            <h1 id="mor-part-events-heading">Eventos comunitarios</h1>

            <div className="mor-part-toolbar">
                <div className="mor-part-segment" role="group" aria-label="Filtrar eventos">
                    <button
                        type="button"
                        aria-pressed={scope === 'todos'}
                        onClick={() => setScope('todos')}
                    >
                        Todos los eventos
                    </button>

                    <button
                        type="button"
                        aria-pressed={scope === 'mis'}
                        onClick={() => setScope('mis')}
                    >
                        Mi asistencia
                        {attendingIds.length > 0 ? ` (${attendingIds.length})` : ''}
                    </button>
                </div>

                <div className="mor-part-segment" role="group" aria-label="Tipo de vista">
                    <button
                        type="button"
                        aria-pressed={view === 'calendario'}
                        onClick={() => setView('calendario')}
                    >
                        <CalendarDays size={20} aria-hidden="true" />
                        Calendario
                    </button>

                    <button
                        type="button"
                        aria-pressed={view === 'lista'}
                        onClick={() => setView('lista')}
                    >
                        <List size={20} aria-hidden="true" />
                        Lista
                    </button>
                </div>
            </div>

            {view === 'calendario' ? (
                <div className="mor-part-layout">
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

            <p className="mor-part-note">
                Datos de demostración. No se publican eventos ni asistencias reales.
            </p>
        </section>
    );
}