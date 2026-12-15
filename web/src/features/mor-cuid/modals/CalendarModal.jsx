import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import CuidModal from '../components/CuidModal.jsx';
import {
  buildMonthCells,
  dateParts,
  formatLongDate,
  formatMonthTitle,
} from '../data/watchFormat.js';

const WEEKDAYS = ['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'];

function CalendarBody({ value, min, onSelect }) {
  const initial = dateParts(value) || { year: 2026, month: 12 };
  const [cursor, setCursor] = useState({
    year: initial.year,
    monthIndex: initial.month - 1,
  });

  const cells = buildMonthCells(cursor.year, cursor.monthIndex);
  const atStart = cursor.year === 2024 && cursor.monthIndex === 0;
  const atEnd = cursor.year === 2028 && cursor.monthIndex === 11;

  function move(delta) {
    const next = new Date(cursor.year, cursor.monthIndex + delta, 1);
    setCursor({
      year: next.getFullYear(),
      monthIndex: next.getMonth(),
    });
  }

  return (
    <>
      <div className="mor-cuid-calendar-nav">
        <button
          type="button"
          aria-label="Mes anterior"
          disabled={atStart}
          onClick={() => move(-1)}
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>

        <strong>{formatMonthTitle(cursor.year, cursor.monthIndex)}</strong>

        <button
          type="button"
          aria-label="Mes siguiente"
          disabled={atEnd}
          onClick={() => move(1)}
        >
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>

      <div className="mor-cuid-calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="mor-cuid-calendar-grid">
        {cells.map((iso, index) => {
          if (!iso) {
            return <span key={`empty-${index}`} />;
          }

          const day = dateParts(iso).day;
          const disabled = Boolean(min && iso < min);

          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              aria-pressed={iso === value}
              aria-label={formatLongDate(iso)}
              onClick={() => onSelect(iso)}
            >
              {day}
            </button>
          );
        })}
      </div>
    </>
  );
}

export default function CalendarModal({
  open,
  field,
  value,
  min,
  onSelect,
  onClose,
}) {
  const title = field === 'returnDate'
    ? 'Fecha de regreso'
    : 'Fecha de salida';

  return (
    <CuidModal
      open={open}
      wide
      title={title}
      description="Elige un día. La fecha solo se usa en este ejemplo."
      onClose={onClose}
    >
      {open && (
        <CalendarBody
          key={`${field}-${value || 'vacio'}`}
          value={value}
          min={min}
          onSelect={onSelect}
        />
      )}
    </CuidModal>
  );
}
