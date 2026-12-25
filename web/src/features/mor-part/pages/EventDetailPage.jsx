import { Link } from 'react-router';
import {
    ArrowLeft,
    CalendarDays,
    Check,
    Clock,
    MapPin,
    Users,
    X,
} from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { IconButton } from '../../../shared/components/IconButton.jsx';
import { getResidentPath } from '../../../app/navigation/residentNavigation.js';
import AttendanceButton from '../components/AttendanceButton.jsx';
import {
    formatLongDate,
    formatTimeRange,
    getAvailableSpots,
} from '../data/mockEvents.js';
import { detailColumns, note, page } from '../ui.js';

export default function EventDetailPage({
    event,
    attending,
    showNotice,
    onConfirm,
    onRequestCancel,
    onDismissNotice,
}) {
    const facts = [
        { icon: CalendarDays, label: 'Fecha', value: formatLongDate(event.date) },
        { icon: Clock, label: 'Hora', value: formatTimeRange(event) },
        { icon: MapPin, label: 'Lugar', value: event.placeFull ?? 'Por confirmar' },
        { icon: Users, label: 'Organiza', value: event.organizer },
    ];

    return (
        <section className={page} aria-labelledby="mor-part-detail-heading">
            <h1 id="mor-part-detail-heading" className="m-0">
                Detalle del evento
            </h1>

            {/* Región accesible: anuncia la confirmación a lectores de pantalla */}
            <p className="sr-only" role="status">
                {showNotice ? 'Asistencia confirmada. Tu cupo quedó registrado.' : ''}
            </p>

            {showNotice && (
                <div className="flex items-center gap-3 rounded-xl border border-success bg-success-soft px-4 py-3 text-success">
                    <Check size={22} aria-hidden="true" />

                    <div className="flex-1">
                        <strong>Asistencia confirmada</strong>
                        <p className="m-0 text-ink">
                            Tu cupo quedó registrado. Puedes cancelar desde el evento.
                        </p>
                    </div>

                    <IconButton
                        label="Cerrar aviso"
                        icon={X}
                        onClick={onDismissNotice}
                    />
                </div>
            )}

            <div>
                <Link
                    to={getResidentPath('eventos')}
                    aria-label="Volver a eventos"
                    className="inline-flex size-11 items-center justify-center rounded-lg border border-line bg-surface text-primary no-underline hover:bg-primary-soft"
                >
                    <ArrowLeft size={20} aria-hidden="true" />
                </Link>
            </div>

            <div className={detailColumns}>
                <Card>
                    <h2 className="mb-6 text-[22px]">{event.fullTitle ?? event.title}</h2>

                    <ul className="m-0 grid list-none gap-4 p-0">
                        {facts.map(({ icon: Icon, label, value }) => (
                            <li
                                key={label}
                                className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4"
                            >
                                <span
                                    aria-hidden="true"
                                    className="grid size-11 place-items-center rounded-lg bg-primary-soft text-primary"
                                >
                                    <Icon size={22} />
                                </span>

                                <span className="grid">
                                    <small>{label}</small>
                                    <strong>{value}</strong>
                                </span>
                            </li>
                        ))}
                    </ul>

                    <p className="mt-6 mb-0 border-t border-line pt-4">
                        {event.description}
                    </p>
                </Card>

                <AttendanceButton
                    attending={attending}
                    registrationOpen={event.status === 'abierta'}
                    availableSpots={getAvailableSpots(event, attending)}
                    capacity={event.capacity}
                    onConfirm={onConfirm}
                    onCancel={onRequestCancel}
                />
            </div>

            <p className={note}>
                Datos de demostración. La asistencia no se registra en ningún servidor.
            </p>
        </section>
    );
}