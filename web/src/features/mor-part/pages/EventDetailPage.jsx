import { Link } from 'react-router';
import { ArrowLeft, CalendarDays, Check, Clock, MapPin, Users, X } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { getResidentPath } from '../../../app/navigation/residentNavigation.js';
import AttendanceButton from '../components/AttendanceButton.jsx';
import {
    formatLongDate,
    formatTimeRange,
    getAvailableSpots,
} from '../data/mockEvents.js';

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
        <section className="mor-part-page" aria-labelledby="mor-part-detail-heading">
            <h1 id="mor-part-detail-heading">Detalle del evento</h1>

            {/* Región accesible: anuncia la confirmación a lectores de pantalla */}
            <p className="mor-part-sr-only" role="status">
                {showNotice ? 'Asistencia confirmada. Tu cupo quedó registrado.' : ''}
            </p>

            {showNotice && (
                <div className="mor-part-notice">
                    <Check size={22} aria-hidden="true" />

                    <div>
                        <strong>Asistencia confirmada</strong>
                        <p>Tu cupo quedó registrado. Puedes cancelar desde el evento.</p>
                    </div>

                    <button
                        type="button"
                        className="mor-part-icon-button"
                        aria-label="Cerrar aviso"
                        onClick={onDismissNotice}
                    >
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>
            )}

            <div>
                <Link
                    to={getResidentPath('eventos')}
                    className="mor-part-icon-button"
                    aria-label="Volver a eventos"
                >
                    <ArrowLeft size={20} aria-hidden="true" />
                </Link>
            </div>

            <div className="mor-part-detail">
                <Card>
                    <h2 className="mor-part-detail-title">
                        {event.fullTitle ?? event.title}
                    </h2>

                    <ul className="mor-part-facts">
                        {facts.map(({ icon: Icon, label, value }) => (
                            <li key={label}>
                                <span className="mor-part-fact-icon" aria-hidden="true">
                                    <Icon size={22} />
                                </span>

                                <span>
                                    <small>{label}</small>
                                    <strong>{value}</strong>
                                </span>
                            </li>
                        ))}
                    </ul>

                    <p className="mor-part-description">{event.description}</p>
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

            <p className="mor-part-note">
                Datos de demostración. La asistencia no se registra en ningún servidor.
            </p>
        </section>
    );
}