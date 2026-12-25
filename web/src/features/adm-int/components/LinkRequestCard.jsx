import { Inbox, Send } from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { StatusBadge } from '../../../shared/components/StatusBadge.jsx';
import { Button } from '../../../shared/components/Button.jsx';

// Solicitud pendiente: recibida (se puede revisar) o enviada (solo estado).
export function LinkRequestCard({ link, onReview, onOpen }) {
  const received = link.status === 'solicitud_recibida';
  const Icon = received ? Inbox : Send;
  return (
    <Card className="grid content-start gap-3 p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-warning-soft text-warning"><Icon size={22} aria-hidden="true" /></span>
        <div className="grid gap-0.5">
          <h3 className="m-0">{link.neighborhood.name}</h3>
          <small className="text-muted">{received ? 'Te envió una solicitud' : 'Esperando su respuesta'}</small>
        </div>
      </div>
      <StatusBadge status={link.status} />
      {received
        ? <Button onClick={() => onReview(link)} aria-label={`Revisar solicitud de ${link.neighborhood.name}`}>Revisar solicitud</Button>
        : <Button variant="secondary" onClick={() => onOpen(link)} aria-label={`Ver solicitud enviada a ${link.neighborhood.name}`}>Ver solicitud</Button>}
    </Card>
  );
}
