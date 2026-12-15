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
import '../styles/resident-map.css';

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
    <section className="mor-map-page" aria-labelledby="mor-map-heading">
      <header className="mor-map-heading">
        <h1 id="mor-map-heading">Mapa del barrio</h1>
        <p>Jipiro</p>
      </header>
      <div className="mor-map-toolbar">
        <nav className="mor-map-tabs" aria-label="Tipo de mapa">
          <Link to={mapPath} aria-current={!isIncidents ? 'page' : undefined}>Lugares</Link>
          <Link to={`${mapPath}?vista=incidentes`} aria-current={isIncidents ? 'page' : undefined}>Incidentes</Link>
        </nav>
        <div className="mor-map-search">
          <Search size={22} aria-hidden="true" />
          <input type="search" aria-label={searchLabel} placeholder={searchLabel}
            value={query} onChange={changeQuery} />
          {query && <button type="button" aria-label="Limpiar búsqueda" onClick={clearQuery}><X size={20} aria-hidden="true" /></button>}
        </div>
        <button ref={filterButtonRef} className="mor-map-filter" type="button" aria-expanded={filtersOpen}
          aria-controls={filtersOpen ? 'mor-map-filters-panel' : undefined}
          onClick={() => filtersOpen ? closeFilters() : setFiltersOpen(true)}>
          <SlidersHorizontal size={22} aria-hidden="true" /> Filtros{chips.length > 0 ? ` (${chips.length})` : ''}
        </button>
      </div>
      {chips.length > 0 && (
        <div className="mor-map-chips" aria-label="Filtros activos">
          {chips.map(chip => <button key={`${chip.key}-${chip.value}`} type="button" className="mor-map-chip"
            aria-label={`Quitar filtro ${chip.label}`} onClick={() => deleteChip(chip)}>{chip.label}<X size={16} aria-hidden="true" /></button>)}
          <button type="button" className="mor-map-clear-filter" onClick={() => { setFilters(emptyFilters()); setSelectedId(null); setFiltersOpen(false); filterButtonRef.current?.focus(); }}>Limpiar filtros</button>
        </div>
      )}
      <div className="mor-map-grid">
        <IllustrativeMap items={items} selectedId={selected?.id} onSelect={selectItem} isIncidents={isIncidents} />
        {filtersOpen ? (
          <MapFiltersPanel isIncidents={isIncidents} applied={filters} onApply={applyFilters} onClose={closeFilters} />
        ) : detail ? (
          <MapDetailPanel key={detail.id} detail={detail} isIncidents={isIncidents} onClose={closeDetail} />
        ) : (
        <section className="mor-map-results" aria-label={`Resultados de ${plural}`}>
          <h2 ref={resultsHeadingRef} tabIndex={-1} aria-live="polite">{items.length} {items.length === 1 ? singular : plural}</h2>
          {items.length ? (
            <ul className="mor-map-list">
              {items.map((item) => (
                <li key={item.id}>
                  <button type="button" className="mor-map-result" aria-pressed={selected?.id === item.id} onClick={() => selectItem(item.id)}>
                    <span className={`mor-map-result-icon${isIncidents ? ` mor-map-tone--${urgencyTone[item.urgency]}` : ''}`}><PlaceIcon type={item.icon} /></span>
                    <span className="mor-map-result-text"><strong>{item.name}</strong><small>{isIncidents ? `${item.urgency} · ${item.status}` : item.category}</small></span>
                    <ChevronRight size={20} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mor-map-empty">
              <SearchX size={44} aria-hidden="true" />
              <h3>No hay resultados</h3>
              <p>Prueba con otros filtros o cambia la búsqueda.</p>
              <button type="button" className="button button--primary" onClick={clearAll}>Limpiar filtros y búsqueda</button>
            </div>
          )}
        </section>
        )}
      </div>
      <p className="mor-map-note">Datos ilustrativos. No se utiliza GPS ni se muestran domicilios privados. Filtros, resultados y fichas de demostración.</p>
    </section>
  );
}
