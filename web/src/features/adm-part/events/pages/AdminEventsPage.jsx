import { useState } from 'react';
import { Link } from 'react-router';
import { CalendarDays, Eye, List, Plus } from 'lucide-react';

import { Button } from '../../../../shared/components/Button.jsx';
import { buttonStyles } from '../../../../shared/components/buttonStyles.js';
import { Card } from '../../../../shared/components/Card.jsx';
import { DataTable } from '../../../../shared/components/DataTable.jsx';
import { PageHeader } from '../../../../shared/components/PageHeader.jsx';
import { SearchField } from '../../../../shared/components/SearchField.jsx';
import { Select } from '../../../../shared/components/Select.jsx';
import { addMonths } from '../../../../shared/lib/calendar.js';
import { cn } from '../../../../shared/lib/cn.js';
import { AdminEventCalendar } from '../components/AdminEventCalendar.jsx';
import { EventStatusBadge } from '../components/EventStatusBadge.jsx';
import {
  EVENT_TYPES,
  INITIAL_MONTH,
  MONTH_OPTIONS,
  STATUS_OPTIONS,
  adminEvents,
  filterEvents,
  formatShortDate,
  getTypeMeta,
  summarizeEvents,
} from '../data/mockAdminEvents.js';
import { iconLink, segmentButton, stack, toolbar } from '../ui.js';

const typeOptions = EVENT_TYPES.map(({ value, label }) => ({ value, label }));
const SECTIONS = ['Eventos', 'Grupos', 'Votaciones', 'Solicitudes de obra'];

// Las demás secciones son de otro responsable: aquí solo se muestran para conservar el diseño.
function SectionNav() {
  return (
    <nav aria-label="Secciones de participación">
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {SECTIONS.map((name, index) => (
          <li key={name}>
            <span
              aria-current={index === 0 ? 'page' : undefined}
              aria-disabled={index === 0 ? undefined : 'true'}
              title={index === 0 ? undefined : 'Disponible al integrar el módulo ADM-PART'}
              className={cn(
                'inline-flex min-h-12 items-center rounded-lg border px-[18px] font-semibold',
                index === 0 ? 'border-primary bg-primary text-white' : 'border-line bg-surface text-muted',
              )}
            >
              {name}
            </span>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// ADM-PART 16 · Eventos comunitarios (lista) y 16A · Calendario administrativo.
// `initialView`: 'list' | 'calendar'.
export default function AdminEventsPage({
  state = 'ready',
  initialView = 'list',
  createHref = '?pantalla=17',
  manageHref = '?pantalla=19',
}) {
  const [view, setView] = useState(initialView);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [month, setMonth] = useState('2026-11');
  const [cursor, setCursor] = useState(INITIAL_MONTH);

  const rows = state === 'empty' ? [] : filterEvents(adminEvents, { query, type, status, month });
  const summary = summarizeEvents(rows);

  function clearFilters() {
    setQuery('');
    setType('');
    setStatus('');
    setMonth('');
  }

  function shiftMonth(delta) {
    setCursor(({ year, month: current }) => {
      const next = addMonths(year, current, delta);
      return { year: next.year, month: next.monthIndex };
    });
  }

  const columns = [
    { key: 'title', header: 'Evento', render: (row) => <strong>{row.id} · {row.title}</strong> },
    { key: 'type', header: 'Tipo', render: (row) => getTypeMeta(row.type).short },
    { key: 'start', header: 'Fecha', render: (row) => formatShortDate(row.start) },
    { key: 'place', header: 'Lugar' },
    { key: 'status', header: 'Estado', render: (row) => <EventStatusBadge status={row.status} /> },
    {
      key: 'view',
      header: 'Ver',
      render: (row) => (
        <Link to={manageHref} aria-label={`Administrar ${row.title}`} className={iconLink}>
          <Eye size={20} aria-hidden="true" />
        </Link>
      ),
    },
  ];

  return (
    <div className={stack}>
      <PageHeader code="ADM-PART 16" title="Eventos comunitarios" className="mb-0" />

      <SectionNav />

      {view === 'list' && (
        <div className={toolbar}>
          <SearchField className="min-w-64 flex-1" label="Buscar evento" placeholder="Nombre del evento" value={query} onChange={setQuery} />
          <Select label="Tipo" placeholder="Todos" options={typeOptions} value={type} onChange={(event) => setType(event.target.value)} className="mb-0" />
          <Select label="Estado" placeholder="Todos" options={STATUS_OPTIONS} value={status} onChange={(event) => setStatus(event.target.value)} className="mb-0" />
          <Select label="Mes" placeholder="Todos" options={MONTH_OPTIONS} value={month} onChange={(event) => setMonth(event.target.value)} className="mb-0" />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <Link to={createHref} className={buttonStyles('primary')}>
            <Plus size={18} aria-hidden="true" />
            Crear evento
          </Link>
          {view === 'list' && <Button variant="secondary" onClick={clearFilters}>Limpiar filtros</Button>}
        </div>

        <div className="inline-flex flex-wrap gap-2" role="group" aria-label="Tipo de vista">
          <button type="button" aria-pressed={view === 'calendar'} className={segmentButton(view === 'calendar')} onClick={() => setView('calendar')}>
            <CalendarDays size={18} aria-hidden="true" />
            Calendario
          </button>
          <button type="button" aria-pressed={view === 'list'} className={segmentButton(view === 'list')} onClick={() => setView('list')}>
            <List size={18} aria-hidden="true" />
            Lista
          </button>
        </div>
      </div>

      {view === 'list' ? (
        <>
          <p className="m-0 font-semibold text-muted">
            {summary.programado} programados · {summary.en_curso} en curso · {summary.finalizado} finalizados · {summary.cancelado} cancelados
          </p>
          <DataTable
            caption="Eventos comunitarios"
            columns={columns}
            rows={rows}
            state={state === 'loading' || state === 'error' ? state : 'ready'}
            emptyTitle="No hay eventos con estos filtros"
            emptyMessage="Prueba con otros filtros o crea un evento nuevo."
          />
          <small>
            {rows.length} {rows.length === 1 ? 'evento' : 'eventos'} · Consulta y administra desde el icono de cada fila.
          </small>
        </>
      ) : (
        <Card>
          <AdminEventCalendar
            year={cursor.year}
            month={cursor.month}
            events={state === 'empty' ? [] : adminEvents}
            manageHref={manageHref}
            onPrevious={() => shiftMonth(-1)}
            onNext={() => shiftMonth(1)}
          />
        </Card>
      )}
    </div>
  );
}
