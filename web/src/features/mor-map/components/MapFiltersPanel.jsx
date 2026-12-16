import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { panel, panelHeader, panelTitle, panelClose } from '../ui.js';
import { cn } from '../../../shared/lib/cn.js';
import { emptyFilters, placeCategories, incidentCategories, sectors, dateOptions } from '../data/mapFilters.js';

function FilterSelect({ label, value, onChange, options, allLabel = 'Todos' }) {
  return (
    <label className="flex flex-col">
      <span className="mb-1.5 font-semibold">{label}</span>
      <select className="min-h-12 w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink focus-visible:outline-offset-2" value={value} onChange={event => onChange(event.target.value)}>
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
    <section id="mor-map-filters-panel" className={cn(panel, 'flex flex-col gap-3')} aria-labelledby="mor-map-filters-title"
      onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); } }}>
      <div className={panelHeader}>
        <h2 id="mor-map-filters-title" className={panelTitle}>Filtros</h2>
        <button ref={closeRef} className={cn(panelClose, 'focus-visible:outline-offset-2')} type="button" aria-label="Cerrar filtros sin aplicar" onClick={onClose}><X size={22} aria-hidden="true" /></button>
      </div>
      <form className="flex flex-1 flex-col gap-4" onSubmit={event => { event.preventDefault(); onApply(draft); }}>
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-1.5 font-semibold">{isIncidents ? 'Tipo de incidente' : 'Tipo de lugar'}</legend>
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-1 max-[500px]:grid-cols-1">
            {categories.map(category => (
              <label key={category} className="flex min-h-11 cursor-pointer items-center gap-2 leading-[1.35] [overflow-wrap:anywhere]">
                <input type="checkbox" className="m-0 size-5 shrink-0 accent-primary focus-visible:outline-offset-2" checked={draft.categories.includes(category)} onChange={() => toggleCategory(category)} />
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
        <div className="mt-auto grid gap-2">
          <button type="button" className="min-h-11 cursor-pointer bg-transparent px-2 py-1 text-left font-semibold text-primary hover:underline focus-visible:outline-offset-2" onClick={() => setDraft(emptyFilters())}>Limpiar filtros</button>
          <button type="submit" className={buttonStyles('primary', 'whitespace-normal focus-visible:outline-offset-2')}>Aplicar filtros</button>
        </div>
      </form>
    </section>
  );
}
