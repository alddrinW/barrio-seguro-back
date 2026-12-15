import { Link } from 'react-router';
import { ArrowLeft, ArrowRight } from 'lucide-react';

import {
    MONTH_NAMES,
    getEventDay,
    getEventPath,
} from '../data/mockEvents.js';

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

// La semana inicia en lunes. Se completan las filas con celdas vacías.
function buildCells(year, month) {
    const offset = (new Date(year, month, 1).getDay() + 6) % 7;
    const total = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < offset; i += 1) cells.push(null);
    for (let day = 1; day <= total; day += 1) cells.push(day);
    while (cells.length % 7 !== 0) cells.push(null);

    return cells;
}

export default function EventCalendar({
    year,
    month,
    events,
    attendingIds,
    onPrevious,
    onNext,
}) {
    const cells = buildCells(year, month);
    const monthName = MONTH_NAMES[month];

    return (
        <div className="mor-part-calendar">
            <header className="mor-part-calendar-header">
                <h2>
                    {monthName} {year}
                </h2>

                <div className="mor-part-calendar-nav">
                    <button
                        type="button"
                        className="mor-part-icon-button"
                        aria-label="Mes anterior"
                        onClick={onPrevious}
                    >
                        <ArrowLeft size={20} aria-hidden="true" />
                    </button>

                    <button
                        type="button"
                        className="mor-part-icon-button"
                        aria-label="Mes siguiente"
                        onClick={onNext}
                    >
                        <ArrowRight size={20} aria-hidden="true" />
                    </button>
                </div>
            </header>

            <div className="mor-part-weekdays" aria-hidden="true">
                {WEEKDAYS.map((name) => (
                    <span key={name}>{name}</span>
                ))}
            </div>

            <ol className="mor-part-days" aria-label={`Días de ${monthName} ${year}`}>
                {cells.map((day, index) => {
                    if (day === null) {
                        return (
                            <li
                                key={`empty-${index}`}
                                className="mor-part-day mor-part-day--empty"
                                aria-hidden="true"
                            />
                        );
                    }

                    const dayEvents = events.filter(
                        (event) => getEventDay(event) === day
                    );

                    return (
                        <li key={day} className="mor-part-day">
                            <span className="mor-part-day-number">{day}</span>

                            {dayEvents.map((event) => (
                                <Link
                                    key={event.id}
                                    to={getEventPath(event.id)}
                                    className={`mor-part-chip${attendingIds.includes(event.id)
                                            ? ' mor-part-chip--attending'
                                            : ''
                                        }`}
                                    aria-label={`${event.title}, ${day} de ${monthName.toLowerCase()}`}
                                >
                                    <strong>{event.shortTitle}</strong>
                                    <span>{event.start ?? 'Por definir'}</span>
                                </Link>
                            ))}
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}