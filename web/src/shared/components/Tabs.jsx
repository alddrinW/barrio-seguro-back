import { useRef } from 'react';
import { cn } from '../lib/cn.js';

const tabId = (base, id) => `${base}-tab-${id}`;
const panelId = (base, id) => `${base}-panel-${id}`;

// tabs: [{ id, label, count? }]. Flechas izquierda/derecha, Inicio y Fin cambian de pestaña.
export function Tabs({ tabs, value, onChange, label, idBase = 'tabs' }) {
  const refs = useRef({});
  const move = (index) => {
    const tab = tabs[(index + tabs.length) % tabs.length];
    onChange(tab.id);
    refs.current[tab.id]?.focus();
  };
  const onKeyDown = (event, index) => {
    const keys = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
    if (event.key in keys) { event.preventDefault(); move(keys[event.key]); }
  };
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map((tab, index) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(node) => { refs.current[tab.id] = node; }}
            id={tabId(idBase, tab.id)}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={panelId(idBase, tab.id)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn('-mb-px min-h-12 shrink-0 cursor-pointer border-b-[3px] bg-transparent px-4 font-semibold', selected ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-ink')}
          >
            {tab.label}{tab.count !== undefined && <span className="ml-2 rounded-full bg-neutral-soft px-2 text-sm text-ink">{tab.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function TabPanel({ idBase = 'tabs', id, value, children, className }) {
  if (id !== value) return null;
  return <div role="tabpanel" id={panelId(idBase, id)} aria-labelledby={tabId(idBase, id)} tabIndex={0} className={cn('pt-4', className)}>{children}</div>;
}
