import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Search, SlidersHorizontal, ChevronRight, X, SearchX } from 'lucide-react';
import { getResidentPath } from '../../../app/navigation/residentNavigation.js';
import IllustrativeMap, { PlaceIcon } from '../components/IllustrativeMap.jsx';
import { urgencyTone } from '../data/demoIncidents.js';
import MapFiltersPanel from '../components/MapFiltersPanel.jsx';
import MapDetailPanel from '../components/MapDetailPanel.jsx';
import { getPublicMapDetail } from '../data/mapDetails.js';
import { emptyFilters, activeFilters, removeFilter, filterMapItems } from '../data/mapFilters.js';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { cn } from '../../../shared/lib/cn.js';
import { panel, resultIcon } from '../ui.js';

const searchBox = 'flex min-h-[52px] items-center gap-2.5 rounded-[10px] border border-line bg-surface px-3.5 [&>svg]:shrink-0';
const keepFocusClose = 'focus-visible:outline-offset-2';

const tabLink = 'grid min-h-11 place-items-center rounded-[7px] font-semibold text-ink no-underline aria-[current=page]:bg-surface aria-[current=page]:text-primary';
const clearButton = 'min-h-11 cursor-pointer bg-transparent px-2 py-1 text-left font-semibold text-primary hover:underline';

export default function ResidentMapPage() {
  const [params] = useSearchParams();
  const isIncidents = params.get('vista') === 'incidentes';
  // La clave reinicia búsqueda, selección y zoom al cambiar de vista.
  return <MapView key={isIncidents ? 'incidentes' : 'lugares'} isIncidents={isIncidents} />;
}

function MapView({ isIncidents }) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [filters, setFilters] = useState(emptyFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterButtonRef = useRef(null);
  const resultsHeadingRef = useRef(null);
  const restoreResultsFocus = useRef(false);
  const chips = activeFilters(filters, isIncidents);
  const items = filterMapItems({ isIncidents, query, filters });
  const selected = items.find((item) => item.id === selectedId);
  const detail = selected ? getPublicMapDetail(selected.id, isIncidents) : null;

  useEffect(() => {
    if (!selected && !filtersOpen && restoreResultsFocus.current) {
      restoreResultsFocus.current = false;
      resultsHeadingRef.current?.focus();
    }
  }, [selected, filtersOpen]);
  const mapPath = getResidentPath('mapa');
  const searchLabel = isIncidents ? 'Buscar incidentes' : 'Buscar un lugar';
  const plural = isIncidents ? 'incidentes' : 'lugares';
  const singular = isIncidents ? 'incidente' : 'lugar';

  function changeQuery(event) {
    setQuery(event.target.value);
    setSelectedId(null);
  }

  function clearQuery() {
    setQuery('');
    setSelectedId(null);
  }

  function closeFilters() {
    setFiltersOpen(false);
    filterButtonRef.current?.focus();
  }
  function applyFilters(next) {
    setFilters(next);
    setSelectedId(null);
    closeFilters();
  }
  function clearAll() {
    setFilters(emptyFilters());
    clearQuery();
    filterButtonRef.current?.focus();
  }
  function deleteChip(chip) {
    setFilters(previous => removeFilter(previous, chip.key, chip.value));
    setSelectedId(null);
    filterButtonRef.current?.focus();
  }

  function closeDetail() {
    restoreResultsFocus.current = true;
    setSelectedId(null);
  }

  function selectItem(id) {
    if (selectedId === id) {
      closeDetail();
    } else {
      setSelectedId(id);
    }
  }

  return (
    <section className="min-w-0" aria-labelledby="mor-map-heading">
      <header className="mb-3">
        <h1 id="mor-map-heading" className="m-0">Mapa del barrio</h1>
        <p className="mt-1 mb-0 text-muted">Jipiro</p>
      </header>
      <div className="mb-4 grid grid-cols-[minmax(210px,1fr)_minmax(180px,1.4fr)_minmax(120px,0.48fr)] gap-3 max-[1100px]:grid-cols-[minmax(0,1fr)_minmax(110px,auto)] max-[600px]:grid-cols-[minmax(0,1fr)]">
        <nav className="grid grid-cols-2 rounded-[10px] bg-primary-soft p-1 max-[1100px]:col-span-full" aria-label="Tipo de mapa">
          <Link to={mapPath} className={tabLink} aria-current={!isIncidents ? 'page' : undefined}>Lugares</Link>
          <Link to={`${mapPath}?vista=incidentes`} className={tabLink} aria-current={isIncidents ? 'page' : undefined}>Incidentes</Link>
        </nav>
        <div className={cn(searchBox, 'text-primary')}>
          <Search size={22} aria-hidden="true" />
          <input type="search" className="min-h-11 w-full min-w-0 bg-transparent text-ink [&::-webkit-search-cancel-button]:hidden" aria-label={searchLabel} placeholder={searchLabel}
            value={query} onChange={changeQuery} />
          {query && <button type="button" className="grid size-11 shrink-0 cursor-pointer place-items-center bg-transparent text-muted" aria-label="Limpiar búsqueda" onClick={clearQuery}><X size={20} aria-hidden="true" /></button>}
        </div>
        <button ref={filterButtonRef} className={cn(searchBox, keepFocusClose, 'cursor-pointer justify-center font-semibold text-ink aria-expanded:border-primary aria-expanded:bg-primary-soft')} type="button" aria-expanded={filtersOpen}
          aria-controls={filtersOpen ? 'mor-map-filters-panel' : undefined}
          onClick={() => filtersOpen ? closeFilters() : setFiltersOpen(true)}>
          <SlidersHorizontal size={22} aria-hidden="true" /> Filtros{chips.length > 0 ? ` (${chips.length})` : ''}
        </button>
      </div>
      {chips.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2" aria-label="Filtros activos">
          {chips.map(chip => <button key={`${chip.key}-${chip.value}`} type="button" className={cn('inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-primary bg-surface px-3 py-1.5 text-primary', keepFocusClose)}
            aria-label={`Quitar filtro ${chip.label}`} onClick={() => deleteChip(chip)}>{chip.label}<X size={16} aria-hidden="true" /></button>)}
          <button type="button" className={cn(clearButton, keepFocusClose)} onClick={() => { setFilters(emptyFilters()); setSelectedId(null); setFiltersOpen(false); filterButtonRef.current?.focus(); }}>Limpiar filtros</button>
        </div>
      )}
      <div className="grid grid-cols-[minmax(0,1.73fr)_minmax(290px,1fr)] items-stretch gap-4 max-[1100px]:grid-cols-[minmax(0,1fr)]">
        <IllustrativeMap items={items} selectedId={selected?.id} onSelect={selectItem} isIncidents={isIncidents} />
        {filtersOpen ? (
          <MapFiltersPanel isIncidents={isIncidents} applied={filters} onApply={applyFilters} onClose={closeFilters} />
        ) : detail ? (
          <MapDetailPanel key={detail.id} detail={detail} isIncidents={isIncidents} onClose={closeDetail} />
        ) : (
        <section className={panel} aria-label={`Resultados de ${plural}`}>
          <h2 ref={resultsHeadingRef} tabIndex={-1} aria-live="polite" className="m-0 mb-3 text-2xl focus-visible:outline-2 focus-visible:outline-offset-[3px]">{items.length} {items.length === 1 ? singular : plural}</h2>
          {items.length ? (
            <ul className="m-0 grid list-none gap-2 p-0">
              {items.map((item) => (
                <li key={item.id}>
                  <button type="button" className="flex min-h-[70px] w-full cursor-pointer items-center gap-3 rounded-lg border border-line bg-surface p-2.5 text-left text-ink hover:border-primary hover:bg-primary-soft aria-pressed:border-primary aria-pressed:bg-primary-soft [&>svg]:shrink-0 [&>svg]:text-muted" aria-pressed={selected?.id === item.id} onClick={() => selectItem(item.id)}>
                    <span className={resultIcon(isIncidents && urgencyTone[item.urgency])}><PlaceIcon type={item.icon} /></span>
                    <span className="flex min-w-0 flex-1 flex-col leading-[1.35] [overflow-wrap:anywhere]"><strong>{item.name}</strong><small className="text-sm">{isIncidents ? `${item.urgency} · ${item.status}` : item.category}</small></span>
                    <ChevronRight size={20} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-3 px-1 py-9 text-center text-muted">
              <SearchX size={44} aria-hidden="true" />
              <h3 className="m-0 text-xl font-bold text-ink">No hay resultados</h3>
              <p className="m-0">Prueba con otros filtros o cambia la búsqueda.</p>
              <button type="button" className={buttonStyles('primary', 'w-full whitespace-normal')} onClick={clearAll}>Limpiar filtros y búsqueda</button>
            </div>
          )}
        </section>
        )}
      </div>
      <p className="mt-2.5 mb-0 text-[13px] text-muted">Datos ilustrativos. No se utiliza GPS ni se muestran domicilios privados. Filtros, resultados y fichas de demostración.</p>
    </section>
  );
}
