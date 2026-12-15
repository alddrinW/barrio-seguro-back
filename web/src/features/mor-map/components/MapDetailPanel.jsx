import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { X } from 'lucide-react';
import { getResidentPath } from '../../../app/navigation/residentNavigation.js';
import { PlaceIcon } from './IllustrativeMap.jsx';
import { urgencyTone } from '../data/demoIncidents.js';
import { getPlaceReportPath } from '../data/mapDetails.js';

export default function MapDetailPanel({ detail, isIncidents, onClose }) {
  const headingRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => { headingRef.current?.focus(); }, []);
  const tone = isIncidents ? ` mor-map-tone--${urgencyTone[detail.urgency]}` : '';
  return (
    <section className="mor-map-results mor-map-detail" aria-labelledby="mor-map-detail-title"
      onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); } }}>
      <div className="mor-map-filters-header">
        <h2 ref={headingRef} tabIndex={-1} id="mor-map-detail-title">Detalle del {isIncidents ? 'incidente' : 'lugar'}</h2>
        <button className="mor-map-close-filter" type="button" aria-label="Cerrar detalle" onClick={onClose}><X size={22} aria-hidden="true" /></button>
      </div>
      <span className={`mor-map-result-icon mor-map-detail-icon${tone}`}><PlaceIcon type={detail.icon} size={30} /></span>
      <div className="mor-map-detail-summary">
        <h3>{detail.name}</h3>
        {isIncidents ? (
          <p className={`mor-map-detail-status${tone}`}>{detail.urgency} · {detail.status}</p>
        ) : (
          <>
            <p className="mor-map-detail-category">{detail.category}</p>
            <p className="mor-map-detail-verification">{detail.verification === 'Por validar' ? 'Pendiente de verificación' : 'Validado (demostración)'}</p>
          </>
        )}
      </div>
      {isIncidents ? (
        <>
          <dl className="mor-map-detail-fields">
            <dt>Ubicación pública</dt><dd>Barrio {detail.sector} (aprox.)</dd>
          </dl>
          <p className="mor-map-detail-note">Solo información autorizada. Datos ficticios.</p>
          {expanded && (
            <div id="mor-map-public-detail" className="mor-map-detail-extra">
              <dl className="mor-map-detail-fields">
                <dt>Tipo de incidente</dt><dd>{detail.category}</dd>
                <dt>Urgencia</dt><dd>{detail.urgency}</dd>
                <dt>Estado</dt><dd>{detail.status}</dd>
                <dt>Antigüedad simulada</dt><dd>{detail.ageDays} {detail.ageDays === 1 ? 'día' : 'días'}</dd>
              </dl>
              <p className="mor-map-detail-note">Sin identidad del reportante, dirección exacta ni evidencias privadas.</p>
            </div>
          )}
          <button className="button button--primary mor-map-detail-action" type="button" aria-expanded={expanded}
            aria-controls={expanded ? 'mor-map-public-detail' : undefined} onClick={() => setExpanded(value => !value)}>{expanded ? 'Ocultar detalle' : 'Ver detalle'}</button>
        </>
      ) : (
        <>
          <dl className="mor-map-detail-fields">
            <dt>Referencia</dt><dd>{detail.reference}</dd>
            <dt>Teléfono</dt><dd>{detail.phone}</dd>
          </dl>
          <p>{detail.description}</p>
          <p className="mor-map-detail-note">Información ilustrativa. No reemplaza una llamada al 911.</p>
          <Link className="button button--primary mor-map-detail-action" to={getPlaceReportPath(getResidentPath('avisos'), detail.id)}>Crear aviso sobre este lugar</Link>
        </>
      )}
    </section>
  );
}
