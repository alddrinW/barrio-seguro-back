import { useState } from 'react';
import { Filter, Plus } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { FilterChips, FilterPanel } from '../../../shared/components/FilterPanel.jsx';
import { PageHeader } from '../../../shared/components/PageHeader.jsx';
import { SearchField } from '../../../shared/components/SearchField.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { countActiveFilters } from '../../../shared/lib/filters.js';
import { PublicPointsTable } from '../components/PublicPointsTable.jsx';
import { PointHistoryModal } from '../modals/PointHistoryModal.jsx';
import { emptyPointFilters, filterPoints, POINT_TYPES, publicPoints, VERIFICATION_OPTIONS } from '../data/mockPublicPoints.js';
import { stack, toolbar } from '../ui.js';

const FIELDS = [
  { key: 'tipos', label: 'Tipo', type: 'checkboxes', options: POINT_TYPES },
  { key: 'verificacion', label: 'Verificación', type: 'select', options: VERIFICATION_OPTIONS },
  { key: 'estado', label: 'Estado', type: 'select', options: [{ value: 'activo', label: 'Activo' }, { value: 'inactivo', label: 'Inactivo' }] },
];

// ADM-TERR 06 · Puntos públicos (+ 06A filtros, 07B historial). `initialModal`: 'filters' | 'history'.
export default function PublicPointsPage({ state = 'ready', initialModal = null, editHref }) {
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(emptyPointFilters);
  const [showFilters, setShowFilters] = useState(initialModal === 'filters');
  const [history, setHistory] = useState(initialModal === 'history' ? publicPoints[2] : null);

  const rows = state === 'empty' ? [] : filterPoints(publicPoints, { query, ...filters });
  const active = countActiveFilters(filters, FIELDS);

  return (
    <div className={stack}>
      <PageHeader
        code="ADM-TERR 06"
        title="Puntos públicos"
        description="Lugares del barrio que ven los vecinos en el mapa. Revisa, valida y mantén su información."
        actions={<Button onClick={() => toast.show({ tone: 'neutral', title: 'Registro de puntos', message: 'El alta de nuevos puntos se implementa en la fase 2.' })}><Plus size={18} aria-hidden="true" />Nuevo punto</Button>}
      />
      <div className={toolbar}>
        <SearchField className="min-w-64 flex-1" label="Buscar punto" placeholder="Buscar por nombre o referencia" value={query} onChange={setQuery} />
        <Button variant="secondary" aria-expanded={showFilters} onClick={() => setShowFilters((value) => !value)}>
          <Filter size={18} aria-hidden="true" />Filtros{active > 0 && ` (${active})`}
        </Button>
      </div>
      {showFilters && <FilterPanel fields={FIELDS} value={filters} onChange={setFilters} onClear={() => setFilters(emptyPointFilters)} />}
      <FilterChips fields={FIELDS} value={filters} onChange={setFilters} />
      <PublicPointsTable points={rows} state={state} editHref={editHref} onHistory={setHistory} onRetry={() => toast.show({ title: 'Reintento simulado' })} />
      <PointHistoryModal open={Boolean(history)} pointName={history?.name} onClose={() => setHistory(null)} />
    </div>
  );
}
