import { Building2 } from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { StatusBadge } from '../../../shared/components/StatusBadge.jsx';
import { Button } from '../../../shared/components/Button.jsx';

// Tarjeta de un barrio vinculado (o con vínculo finalizado).
export function NeighborhoodCard({ link, onOpen }) {
  const { neighborhood } = link;
  return (
    <Card className="grid content-start gap-3 p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary"><Building2 size={22} aria-hidden="true" /></span>
        <div className="grid gap-0.5">
          <h3 className="m-0">{neighborhood.name}</h3>
          <small className="text-muted">{neighborhood.city} · {neighborhood.president}</small>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusBadge status={link.status} />
        {link.since && <small className="text-muted">Desde {link.since}</small>}
      </div>
      <Button variant="secondary" onClick={() => onOpen(link)} aria-label={`Ver detalle de ${neighborhood.name}`}>Ver detalle</Button>
    </Card>
  );
}
