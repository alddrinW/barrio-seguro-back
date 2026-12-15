import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { emptyFilters, placeCategories, incidentCategories, sectors, dateOptions } from '../data/mapFilters.js';

function FilterSelect({ label, value, onChange, options, allLabel = 'Todos' }) {
  return (
    <label className="mor-map-filter-field">
      <span>{label}</span>
      <select value={value} onChange={event => onChange(event.target.value)}>
        <option value="">{allLabel}</option>
        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}
const asOptions = values => values.map(value => ({ value, label: value }));

export default function MapFiltersPanel({ isIncidents, applied, onApply, onClose }) {
  const [draft, setDraft] = useState(() => ({ ...applied, categories: [...applied.categories] }));
  const closeRef = useRef(null);
  useEffect(() => { closeRef.current?.focus(); }, []);
  const categories = isIncidents ? incidentCategories : placeCategories;

  function toggleCategory(value) {
    setDraft(previous => ({ ...previous, categories: previous.categories.includes(value)
      ? previous.categories.filter(category => category !== value) : [...previous.categories, value] }));
  }
  function setField(key, value) {
    setDraft(previous => ({ ...previous, [key]: value }));
  }
  return (
    <section id="mor-map-filters-panel" className="mor-map-results mor-map-filters-panel" aria-labelledby="mor-map-filters-title"
      onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); } }}>
      <div className="mor-map-filters-header">
        <h2 id="mor-map-filters-title">Filtros</h2>
        <button ref={closeRef} className="mor-map-close-filter" type="button" aria-label="Cerrar filtros sin aplicar" onClick={onClose}><X size={22} aria-hidden="true" /></button>
      </div>
      <form className="mor-map-filters-form" onSubmit={event => { event.preventDefault(); onApply(draft); }}>
        <fieldset className="mor-map-filter-types">
          <legend>{isIncidents ? 'Tipo de incidente' : 'Tipo de lugar'}</legend>
          <div className="mor-map-filter-options">
            {categories.map(category => (
              <label key={category} className="mor-map-filter-choice">
                <input type="checkbox" checked={draft.categories.includes(category)} onChange={() => toggleCategory(category)} />
                <span>{category}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {isIncidents && <>
          <FilterSelect label="Fecha" value={draft.period} onChange={value => setField('period', value)} allLabel="Todas las fechas" options={dateOptions.filter(option => option.value)} />
          <FilterSelect label="Estado" value={draft.status} onChange={value => setField('status', value)} options={asOptions(['En revisión', 'Recibido'])} />
        </>}
        <FilterSelect label="Barrio o sector" value={draft.sector} onChange={value => setField('sector', value)} options={asOptions(sectors)} />
        {!isIncidents && <FilterSelect label="Verificación" value={draft.verification} onChange={value => setField('verification', value)} options={asOptions(['Validado', 'Por validar'])} />}
        <div className="mor-map-filter-actions">
          <button type="button" className="mor-map-clear-filter" onClick={() => setDraft(emptyFilters())}>Limpiar filtros</button>
          <button type="submit" className="button button--primary">Aplicar filtros</button>
        </div>
      </form>
    </section>
  );
}
