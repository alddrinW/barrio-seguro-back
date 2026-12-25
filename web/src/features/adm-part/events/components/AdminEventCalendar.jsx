import { Link } from 'react-router';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { IconButton } from '../../../../shared/components/IconButton.jsx';
import { buildMonthGrid } from '../../../../shared/lib/calendar.js';
import { cn } from '../../../../shared/lib/cn.js';
import { MONTH_NAMES, getTypeMeta } from '../data/mockAdminEvents.js';

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const cell =
  'flex min-h-[76px] min-w-0 flex-col gap-1 rounded-lg p-1.5 max-[640px]:min-h-[60px] max-[640px]:p-1';

// Calendario mensual de eventos. `month` es el índice 0-11.
// Usa la cuadrícula compartida (shared/lib/calendar.js); cada evento enlaza a su administración.
export function AdminEventCalendar({ year, month, events, manageHref, onPrevious, onNext }) {
  const days = buildMonthGrid(year, month).flat();
  const monthName = MONTH_NAMES[month];

  return (
    <div>
      <header className="mb-4 flex items-center justify-between gap-3">
        <h2 className="m-0">
          {monthName} {year}
        </h2>

        <div className="flex gap-2">
          <IconButton variant="secondary" icon={ChevronLeft} label="Mes anterior" className="text-primary" onClick={onPrevious} />
          <IconButton variant="secondary" icon={ChevronRight} label="Mes siguiente" className="text-primary" onClick={onNext} />
        </div>
      </header>

      <div aria-hidden="true" className="mb-1.5 grid grid-cols-7 gap-1.5 text-center text-sm font-semibold text-muted">
        {WEEKDAYS.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>

      <ol aria-label={`Días de ${monthName} ${year}`} className="m-0 grid list-none grid-cols-7 gap-1.5 p-0">
        {days.map((day) => {
          if (!day.inMonth) {
            return <li key={day.iso} aria-hidden="true" className={cn(cell, 'bg-canvas')} />;
          }

          const dayEvents = events.filter((event) => event.start.startsWith(day.iso));

          return (
            <li key={day.iso} className={cn(cell, 'border border-line bg-surface')}>
              <span className="font-bold">{day.day}</span>

              {dayEvents.map((event) => (
                <Link
                  key={event.id}
                  to={manageHref}
                  aria-label={`Administrar ${event.title}, ${day.day} de ${monthName.toLowerCase()}`}
                  className="min-w-0 truncate rounded-md bg-primary-soft px-1.5 py-0.5 text-xs font-bold text-primary no-underline hover:outline-2 hover:outline-primary"
                >
                  {getTypeMeta(event.type).short}
                </Link>
              ))}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
