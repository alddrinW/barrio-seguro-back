import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { X } from 'lucide-react';
import { getResidentPath } from '../../../app/navigation/residentNavigation.js';
import { PlaceIcon } from './IllustrativeMap.jsx';
import { urgencyTone } from '../data/demoIncidents.js';
import { getPlaceReportPath } from '../data/mapDetails.js';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { cn } from '../../../shared/lib/cn.js';
import { panel, panelHeader, panelTitle, panelClose, resultIcon, toneText } from '../ui.js';

const fields = 'm-0 border-t border-line pt-3.5 [&_dt]:font-semibold [&_dd]:mt-[3px] [&_dd]:mb-3 [&_dd]:text-muted [&_dd]:[overflow-wrap:anywhere] [&_dd:last-child]:mb-0';
const note = 'm-0 text-sm leading-normal text-muted';
const action = 'mt-auto min-h-[52px] w-full justify-center whitespace-normal text-center';

export default function MapDetailPanel({ detail, isIncidents, onClose }) {
  const headingRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => { headingRef.current?.focus(); }, []);
  const tone = isIncidents ? urgencyTone[detail.urgency] : undefined;
  return (
    <section className={cn(panel, 'flex flex-col gap-4')} aria-labelledby="mor-map-detail-title"
      onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); } }}>
      <div className={panelHeader}>
        <h2 ref={headingRef} tabIndex={-1} id="mor-map-detail-title" className={panelTitle}>Detalle del {isIncidents ? 'incidente' : 'lugar'}</h2>
        <button className={panelClose} type="button" aria-label="Cerrar detalle" onClick={onClose}><X size={22} aria-hidden="true" /></button>
      </div>
      <span className={resultIcon(tone, 'size-16')}><PlaceIcon type={detail.icon} size={30} /></span>
      <div>
        <h3 className="m-0 mb-1.5 text-[22px] leading-[1.3] font-bold [overflow-wrap:anywhere]">{detail.name}</h3>
        {isIncidents ? (
          <p className={cn('m-0 leading-normal font-semibold', tone && toneText[tone])}>{detail.urgency} · {detail.status}</p>
        ) : (
          <>
            <p className="m-0 leading-normal font-semibold text-primary">{detail.category}</p>
            <p className="mt-2 mb-0 w-fit max-w-full rounded-md bg-warning-soft px-2.5 py-1.5 leading-normal font-semibold text-warning-text">{detail.verification === 'Por validar' ? 'Pendiente de verificación' : 'Validado (demostración)'}</p>
          </>
        )}
      </div>
      {isIncidents ? (
        <>
          <dl className={fields}>
            <dt>Ubicación pública</dt><dd>Barrio {detail.sector} (aprox.)</dd>
          </dl>
          <p className={note}>Solo información autorizada. Datos ficticios.</p>
          {expanded && (
            <div id="mor-map-public-detail" className="rounded-lg bg-canvas p-3">
              <dl className={cn(fields, 'border-0 pt-0')}>
                <dt>Tipo de incidente</dt><dd>{detail.category}</dd>
                <dt>Urgencia</dt><dd>{detail.urgency}</dd>
                <dt>Estado</dt><dd>{detail.status}</dd>
                <dt>Antigüedad simulada</dt><dd>{detail.ageDays} {detail.ageDays === 1 ? 'día' : 'días'}</dd>
              </dl>
              <p className={cn(note, 'mt-3')}>Sin identidad del reportante, dirección exacta ni evidencias privadas.</p>
            </div>
          )}
          <button className={buttonStyles('primary', action)} type="button" aria-expanded={expanded}
            aria-controls={expanded ? 'mor-map-public-detail' : undefined} onClick={() => setExpanded(value => !value)}>{expanded ? 'Ocultar detalle' : 'Ver detalle'}</button>
        </>
      ) : (
        <>
          <dl className={fields}>
            <dt>Referencia</dt><dd>{detail.reference}</dd>
            <dt>Teléfono</dt><dd>{detail.phone}</dd>
          </dl>
          <p className="m-0 leading-normal">{detail.description}</p>
          <p className={note}>Información ilustrativa. No reemplaza una llamada al 911.</p>
          <Link className={buttonStyles('primary', action)} to={getPlaceReportPath(getResidentPath('avisos'), detail.id)}>Crear aviso sobre este lugar</Link>
        </>
      )}
    </section>
  );
}
