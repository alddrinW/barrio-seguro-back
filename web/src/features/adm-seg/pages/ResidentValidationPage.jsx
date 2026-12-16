import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { pendingResidents } from '../data/mockDirectiva.js';

export default function ResidentValidationPage({ onReview }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Todos');

  const filteredResidents = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return pendingResidents.filter((resident) => {
      const matchesQuery =
        !normalized ||
        resident.name.toLowerCase().includes(normalized) ||
        resident.cedula.includes(normalized) ||
        resident.sector.toLowerCase().includes(normalized);
      const matchesFilter = filter === 'Todos' || resident.status === filter;
      return matchesQuery && matchesFilter;
    });
  }, [filter, query]);

  return (
    <div className="grid gap-6">
      <Card>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2>Solicitudes de moradores</h2>
            <p className="text-muted">Valida la identidad y pertenencia antes de activar una cuenta.</p>
          </div>
          <Status tone="warning">{pendingResidents.length} pendientes</Status>
        </div>

        <div className="mt-5 grid grid-cols-[minmax(260px,1fr)_auto] gap-4 max-[720px]:grid-cols-1">
          <label className="relative">
            <span className="sr-only">Buscar morador</span>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={20} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nombre, cédula o sector"
              className="min-h-12 w-full rounded-lg border border-field bg-surface py-3 pr-4 pl-12 text-ink"
            />
          </label>

          <div className="flex min-h-12 items-center rounded-lg border border-line p-1" aria-label="Filtrar solicitudes">
            {['Todos', 'Pendiente', 'En revisión'].map((option) => (
              <button
                key={option}
                type="button"
                className={filter === option
                  ? 'min-h-10 rounded-md bg-primary px-3 font-semibold text-white'
                  : 'min-h-10 rounded-md bg-transparent px-3 text-muted'}
                aria-pressed={filter === option}
                onClick={() => setFilter(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-line bg-canvas text-left">
                <th className="px-5 py-4">Morador</th>
                <th className="px-5 py-4">Cédula</th>
                <th className="px-5 py-4">Sector</th>
                <th className="px-5 py-4">Solicitud</th>
                <th className="px-5 py-4">Estado</th>
                <th className="px-5 py-4"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {filteredResidents.map((resident) => (
                <tr key={resident.id} className="border-b border-line last:border-b-0">
                  <td className="px-5 py-4">
                    <strong className="block">{resident.name}</strong>
                    <small>{resident.address}</small>
                  </td>
                  <td className="px-5 py-4">{resident.cedula}</td>
                  <td className="px-5 py-4">{resident.sector}</td>
                  <td className="px-5 py-4">{resident.submittedAt}</td>
                  <td className="px-5 py-4">
                    <Status tone={resident.status === 'En revisión' ? 'neutral' : 'warning'}>
                      {resident.status}
                    </Status>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      className={buttonStyles('secondary')}
                      onClick={() => onReview(resident)}
                    >
                      Revisar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredResidents.length === 0 && (
            <p className="p-8 text-center text-muted">No se encontraron solicitudes con esos filtros.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
