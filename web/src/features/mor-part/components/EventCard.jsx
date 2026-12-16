import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';

import {
    EVENT_STATUS_LABELS,
    formatEventMeta,
    getEventDay,
    getEventMonthShort,
    getEventPath,
} from '../data/mockEvents.js';

export default function EventCard({ event, attending = false }) {
    let statusClass = 'mor-part-card-status';
    let statusText = EVENT_STATUS_LABELS[event.status];

    if (attending) {
        statusClass += ' mor-part-card-status--attending';
        statusText = 'Asistiré';
    } else if (event.status === 'por-confirmar') {
        statusClass += ' mor-part-card-status--pending';
    }

    return (
        <Link to={getEventPath(event.id)} className="mor-part-card">
            <span className="mor-part-card-date">
                <strong>{getEventDay(event)}</strong>
                <span>{getEventMonthShort(event)}</span>
            </span>

            <span className="mor-part-card-info">
                <strong className="mor-part-card-title">{event.title}</strong>
                <span className="mor-part-card-meta">{formatEventMeta(event)}</span>
                <span className={statusClass}>{statusText}</span>
            </span>

            <ChevronRight size={22} aria-hidden="true" />
        </Link>
    );
}