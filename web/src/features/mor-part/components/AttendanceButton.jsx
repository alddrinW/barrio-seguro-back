import { CalendarDays, Check, X } from 'lucide-react';

import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';

const panel = 'grid justify-items-start gap-3';

export default function AttendanceButton({
    attending,
    registrationOpen,
    availableSpots,
    capacity,
    onConfirm,
    onCancel,
}) {
    if (attending) {
        return (
            <Card className={panel} aria-label="Asistencia">
                <Check size={28} className="text-success" aria-hidden="true" />
                <h2 className="m-0">Asistencia confirmada</h2>
                <p className="m-0 text-muted">Tu asistencia está registrada.</p>

                <Button variant="secondary" className="w-full" onClick={onCancel}>
                    <X size={20} aria-hidden="true" />
                    Cancelar asistencia
                </Button>

                <small>La lista de asistentes no es pública.</small>
            </Card>
        );
    }

    if (!registrationOpen) {
        return (
            <Card className={panel} aria-label="Asistencia">
                <CalendarDays size={28} className="text-primary" aria-hidden="true" />
                <h2 className="m-0">Inscripción por confirmar</h2>
                <p className="m-0 text-muted">
                    Podrás confirmar tu asistencia cuando se publique la fecha y el lugar.
                </p>

                <Button className="w-full" disabled>
                    <Check size={20} aria-hidden="true" />
                    Confirmar mi asistencia
                </Button>

                <small>La lista de asistentes no es pública.</small>
            </Card>
        );
    }

    const soldOut = availableSpots !== null && availableSpots <= 0;

    return (
        <Card className={panel} aria-label="Asistencia">
            <CalendarDays size={28} className="text-primary" aria-hidden="true" />
            <h2 className="m-0">{soldOut ? 'Cupos agotados' : '¿Contamos contigo?'}</h2>
            <p className="m-0 text-muted">
                {soldOut
                    ? 'Ya no quedan cupos disponibles.'
                    : `${availableSpots} de ${capacity} cupos disponibles`}
            </p>

            <Button className="w-full" disabled={soldOut} onClick={onConfirm}>
                <Check size={20} aria-hidden="true" />
                Confirmar mi asistencia
            </Button>

            <small>La lista de asistentes no es pública.</small>
        </Card>
    );
}