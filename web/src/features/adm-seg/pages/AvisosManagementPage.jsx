import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { avisos } from '../data/mockAvisos.js';

export default function AvisosManagementPage({ onOpen, onCreate }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Todos');

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return avisos.filter((aviso) => {
      const matchesQuery = !normalized
        || aviso.title.toLowerCase().includes(normalized)
        || aviso.sector.toLowerCase().includes(normalized);
      return matchesQuery && (filter === 'Todos' || aviso.status === filter);
    });
  }, [filter, query]);

  const toneByStatus = {
    Publicado: 'success',
    Pendiente: 'warning',
    Finalizado: 'neutral',
  };

  return (
    <div className="grid gap-6">
      <Card>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2>Gestión de avisos</h2>
            <p className="text-muted">Crea, revisa y publica información para la comunidad.</p>
          </div>
          <button type="button" className={buttonStyles('primary')} onClick={onCreate}>
            <Plus size={20} aria-hidden="true" />
            Nuevo aviso
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <label className="relative min-w-[260px] flex-1">
            <span className="sr-only">Buscar avisos</span>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={20} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por título o sector"
              className="min-h-12 w-full rounded-lg border border-field bg-surface py-3 pr-4 pl-12 text-ink"
            />
          </label>
          <div className="flex rounded-lg border border-line p-1" aria-label="Filtrar avisos">
            {['Todos', 'Pendiente', 'Publicado', 'Finalizado'].map((option) => (
              <button
                key={option}
                type="button"
                className={filter === option ? 'min-h-10 rounded-md bg-primary px-3 font-semibold text-white' : 'min-h-10 rounded-md bg-transparent px-3 text-muted'}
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
                <th className="px-5 py-4">Aviso</th>
                <th className="px-5 py-4">Sector</th>
                <th className="px-5 py-4">Fecha</th>
                <th className="px-5 py-4">Estado</th>
                <th className="px-5 py-4"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((aviso) => (
                <tr key={aviso.id} className="border-b border-line last:border-b-0">
                  <td className="px-5 py-4">
                    <strong className="block">{aviso.title}</strong>
                    <small>{aviso.id} · Prioridad {aviso.priority}</small>
                  </td>
                  <td className="px-5 py-4">{aviso.sector}</td>
                  <td className="px-5 py-4">{aviso.date}</td>
                  <td className="px-5 py-4"><Status tone={toneByStatus[aviso.status]}>{aviso.status}</Status></td>
                  <td className="px-5 py-4 text-right">
                    <button type="button" className={buttonStyles('secondary')} onClick={() => onOpen(aviso)}>Ver detalle</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="p-8 text-center text-muted">No se encontraron avisos.</p>}
        </div>
      </Card>
    </div>
  );
}
