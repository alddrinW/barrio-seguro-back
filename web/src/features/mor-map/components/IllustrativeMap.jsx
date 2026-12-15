import { useState } from 'react';
import { Plus, Minus, LocateFixed, Shield, Trees, Store, Camera, Landmark, Wifi, MapPin, Route, LightbulbOff, MessageSquare, Siren, Circle } from 'lucide-react';

import { urgencyTone } from '../data/demoIncidents.js';
import { cn } from '../../../shared/lib/cn.js';
import { toneBackground, toneText } from '../ui.js';

const icons = { shield: Shield, trees: Trees, store: Store, camera: Camera, landmark: Landmark, wifi: Wifi, route: Route, 'lightbulb-off': LightbulbOff, 'message-square': MessageSquare, siren: Siren, circle: Circle };

const control = 'grid size-11 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-ink disabled:cursor-not-allowed disabled:text-muted';

export function PlaceIcon({ type, size = 22 }) {
  const Icon = icons[type] ?? MapPin;
  return <Icon size={size} aria-hidden="true" />;
}

export default function IllustrativeMap({ items, selectedId, onSelect, isIncidents = false }) {
  const [zoom, setZoom] = useState(1);

  return (
    <div className="relative isolate min-h-[520px] overflow-hidden rounded-xl border border-line bg-map max-[1100px]:min-h-[420px] max-[600px]:min-h-[340px]" aria-label="Mapa ilustrativo del barrio">
      <div className="absolute inset-0 origin-center" style={{ transform: `scale(${zoom})` }}>
        <svg className="absolute block size-full" viewBox="0 0 750 650" preserveAspectRatio="none" aria-hidden="true">
          <rect width="750" height="650" fill="#E5ECE7" />
          {Array.from({ length: 25 }, (_, i) => (
            <rect key={i} x={13 + (i % 5) * 147} y={12 + Math.floor(i / 5) * 125}
              width="128" height="108" rx="7" fill="#D4DFD8" />
          ))}
          <rect x="202" y="150" width="223" height="145" rx="20" fill="#BBDCBC" />
          <text x="220" y="173" fontSize="15" fontWeight="600" fill="#365A3A">Parque Jipiro</text>
          <rect x="660" width="28" height="650" fill="#B4D4E6" />
        </svg>
        {items.map((item) => (
          <button key={item.id} type="button"
            className={cn(
              'absolute grid size-[46px] -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-2 border-white bg-primary p-0 text-white focus-visible:z-[2] focus-visible:outline-ink focus-visible:outline-offset-4',
              selectedId === item.id && 'z-[1] bg-primary-hover outline-3 outline-offset-3 outline-primary',
              isIncidents && toneBackground[urgencyTone[item.urgency]],
            )}
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            aria-label={isIncidents ? `${item.name}, ${item.urgency}, ${item.status}` : `${item.name}, ${item.category}`}
            aria-pressed={selectedId === item.id}
            onClick={() => onSelect(item.id)}>
            <PlaceIcon type={item.icon} />
          </button>
        ))}
      </div>
      <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-surface px-3 py-[5px] text-[13px] text-muted">Mapa ilustrativo</span>
      {isIncidents && (
        <div className="pointer-events-none absolute right-[60px] bottom-3 left-3 flex w-max max-w-[calc(100%_-_72px)] flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink" aria-label="Leyenda de urgencia">
          <strong>Urgencia:</strong>
          {Object.entries(urgencyTone).map(([label, tone]) => (
            <span key={tone} className="inline-flex items-center gap-1.5"><i className={cn('size-3 shrink-0 rounded-full bg-current', toneText[tone])} aria-hidden="true" />{label}</span>
          ))}
        </div>
      )}
      <div className="absolute top-3.5 right-3 grid gap-1.5" role="group" aria-label="Controles del mapa">
        <button type="button" className={control} aria-label="Acercar mapa" title="Acercar mapa" disabled={zoom >= 1.2}
          onClick={() => setZoom((value) => Math.min(1.2, value + 0.1))}><Plus aria-hidden="true" /></button>
        <button type="button" className={control} aria-label="Alejar mapa" title="Alejar mapa" disabled={zoom <= 1}
          onClick={() => setZoom((value) => Math.max(1, value - 0.1))}><Minus aria-hidden="true" /></button>
        <button type="button" className={control} aria-label="Restablecer vista sin GPS" title="Centrar mapa (sin GPS)"
          onClick={() => setZoom(1)}><LocateFixed aria-hidden="true" /></button>
      </div>
    </div>
  );
}
