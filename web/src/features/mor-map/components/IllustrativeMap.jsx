import { useState } from 'react';
import { Plus, Minus, LocateFixed, Shield, Trees, Store, Camera, Landmark, Wifi, MapPin, Route, LightbulbOff, MessageSquare, Siren, Circle } from 'lucide-react';

import { urgencyTone } from '../data/demoIncidents.js';

const icons = { shield: Shield, trees: Trees, store: Store, camera: Camera, landmark: Landmark, wifi: Wifi, route: Route, 'lightbulb-off': LightbulbOff, 'message-square': MessageSquare, siren: Siren, circle: Circle };

export function PlaceIcon({ type, size = 22 }) {
  const Icon = icons[type] ?? MapPin;
  return <Icon size={size} aria-hidden="true" />;
}

export default function IllustrativeMap({ items, selectedId, onSelect, isIncidents = false }) {
  const [zoom, setZoom] = useState(1);

  return (
    <div className="mor-map-canvas" aria-label="Mapa ilustrativo del barrio">
      <div className="mor-map-scene" style={{ transform: `scale(${zoom})` }}>
        <svg className="mor-map-background" viewBox="0 0 750 650" preserveAspectRatio="none" aria-hidden="true">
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
            className={`mor-map-marker${selectedId === item.id ? ' mor-map-marker--selected' : ''}${isIncidents ? ` mor-map-marker--${urgencyTone[item.urgency]}` : ''}`}
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            aria-label={isIncidents ? `${item.name}, ${item.urgency}, ${item.status}` : `${item.name}, ${item.category}`}
            aria-pressed={selectedId === item.id}
            onClick={() => onSelect(item.id)}>
            <PlaceIcon type={item.icon} />
          </button>
        ))}
      </div>
      <span className="mor-map-label">Mapa ilustrativo</span>
      {isIncidents && (
        <div className="mor-map-legend" aria-label="Leyenda de urgencia">
          <strong>Urgencia:</strong>
          {Object.entries(urgencyTone).map(([label, tone]) => (
            <span key={tone}><i className={`mor-map-dot mor-map-tone--${tone}`} aria-hidden="true" />{label}</span>
          ))}
        </div>
      )}
      <div className="mor-map-controls" role="group" aria-label="Controles del mapa">
        <button type="button" aria-label="Acercar mapa" title="Acercar mapa" disabled={zoom >= 1.2}
          onClick={() => setZoom((value) => Math.min(1.2, value + 0.1))}><Plus aria-hidden="true" /></button>
        <button type="button" aria-label="Alejar mapa" title="Alejar mapa" disabled={zoom <= 1}
          onClick={() => setZoom((value) => Math.max(1, value - 0.1))}><Minus aria-hidden="true" /></button>
        <button type="button" aria-label="Restablecer vista sin GPS" title="Centrar mapa (sin GPS)"
          onClick={() => setZoom(1)}><LocateFixed aria-hidden="true" /></button>
      </div>
    </div>
  );
}
