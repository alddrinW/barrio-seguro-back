import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';

import { cn } from '../../../shared/lib/cn.js';
import {
    EVENT_STATUS_LABELS,
    formatEventMeta,
    getEventDay,
    getEventMonthShort,
    getEventPath,
} from '../data/mockEvents.js';

export default function EventCard({ event, attending = false }) {
    let statusText = EVENT_STATUS_LABELS[event.status];
    let statusTone = 'text-primary';

    if (attending) {
        statusText = 'Asistiré';
        statusTone = 'text-success';
    } else if (event.status === 'por-confirmar') {
        statusTone = 'text-warning';
    }

    return (
        <Link
            to={getEventPath(event.id)}
            className="grid min-h-[76px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-line bg-surface px-4 py-3 text-ink no-underline hover:border-primary"
        >
            <span className="flex size-[52px] flex-col items-center justify-center rounded-lg bg-primary-soft leading-tight text-primary">
                <strong className="text-xl">{getEventDay(event)}</strong>
                <span className="text-xs font-bold">{getEventMonthShort(event)}</span>
            </span>

            <span className="grid min-w-0 gap-0.5">
                <strong>{event.title}</strong>
                <span className="text-sm text-muted">{formatEventMeta(event)}</span>
                <span className={cn('text-sm font-bold', statusTone)}>{statusText}</span>
            </span>

            <ChevronRight size={22} aria-hidden="true" />
        </Link>
    );
}