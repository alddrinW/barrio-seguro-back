import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from './IconButton.jsx';
import { addDays, addMonths, buildMonthGrid, isWithin, parseIsoDate } from '../lib/calendar.js';
import { cn } from '../lib/cn.js';

const WEEKDAYS = [['Lu', 'lunes'], ['Ma', 'martes'], ['Mi', 'miércoles'], ['Ju', 'jueves'], ['Vi', 'viernes'], ['Sá', 'sábado'], ['Do', 'domingo']];
const monthName = new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const fullDate = new Intl.DateTimeFormat('es', { dateStyle: 'full', timeZone: 'UTC' });
const toDate = (iso) => { const { year, monthIndex, day } = parseIsoDate(iso); return new Date(Date.UTC(year, monthIndex, day)); };

// Calendario de un solo día. Flechas mueven el foco, RePág/AvPág cambian de mes. `value` y `min`/`max` son 'AAAA-MM-DD'.
export function Calendar({ value, onChange, min, max, initialMonth = value || '2026-12-01', label = 'Calendario' }) {
  const start = parseIsoDate(initialMonth);
  const [view, setView] = useState({ year: start.year, monthIndex: start.monthIndex });
  const [focused, setFocused] = useState(value || initialMonth);
  const root = useRef(null);
  const shouldFocus = useRef(false);

  useEffect(() => {
    if (shouldFocus.current) {
      root.current?.querySelector(`[data-iso="${focused}"]`)?.focus();
      shouldFocus.current = false;
    }
  }, [focused, view]);

  const goTo = (iso) => {
    const { year, monthIndex } = parseIsoDate(iso);
    shouldFocus.current = true;
    setFocused(iso);
    setView({ year, monthIndex });
  };
  const shiftMonth = (amount) => {
    const next = addMonths(view.year, view.monthIndex, amount);
    setView(next);
    setFocused(`${String(next.year).padStart(4, '0')}-${String(next.monthIndex + 1).padStart(2, '0')}-01`);
  };
  const onKeyDown = (event) => {
    const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (event.key in moves) { event.preventDefault(); goTo(addDays(focused, moves[event.key])); }
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault();
      const next = addMonths(view.year, view.monthIndex, event.key === 'PageUp' ? -1 : 1);
      goTo(`${String(next.year).padStart(4, '0')}-${String(next.monthIndex + 1).padStart(2, '0')}-01`);
    }
  };

  const grid = buildMonthGrid(view.year, view.monthIndex);
  const title = monthName.format(new Date(Date.UTC(view.year, view.monthIndex, 1)));

  return (
    <div ref={root} role="group" aria-label={label} className="w-full max-w-[22rem] rounded-xl border border-line bg-surface p-3">
      <div className="mb-2 flex items-center justify-between">
        <IconButton label="Mes anterior" icon={ChevronLeft} onClick={() => shiftMonth(-1)} />
        <strong aria-live="polite" className="capitalize">{title}</strong>
        <IconButton label="Mes siguiente" icon={ChevronRight} onClick={() => shiftMonth(1)} />
      </div>
      <table role="grid" aria-label={title} className="w-full border-collapse text-center" onKeyDown={onKeyDown}>
        <thead>
          <tr>{WEEKDAYS.map(([short, long]) => <th key={short} scope="col" className="pb-1 text-sm font-semibold text-muted"><abbr title={long} className="no-underline">{short}</abbr></th>)}</tr>
        </thead>
        <tbody>
          {grid.map((week) => (
            <tr key={week[0].iso}>
              {week.map((day) => {
                const allowed = isWithin(day.iso, min, max);
                const selected = day.iso === value;
                return (
                  <td key={day.iso} className="p-0.5">
                    <button
                      type="button"
                      data-iso={day.iso}
                      disabled={!allowed}
                      tabIndex={day.iso === focused ? 0 : -1}
                      aria-label={fullDate.format(toDate(day.iso))}
                      aria-pressed={selected}
                      onClick={() => { setFocused(day.iso); onChange?.(day.iso); }}
                      className={cn('size-11 cursor-pointer rounded-lg border border-transparent', day.inMonth ? 'text-ink' : 'text-muted', selected ? 'bg-primary font-bold text-white' : 'bg-transparent hover:bg-primary-soft', 'disabled:cursor-not-allowed disabled:opacity-40')}
                    >
                      {day.day}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
