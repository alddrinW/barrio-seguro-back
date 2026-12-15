import { CalendarDays, Check, X } from 'lucide-react';

import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';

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
            <Card
                className="mor-part-attendance mor-part-attendance--confirmed"
                aria-label="Asistencia"
            >
                <Check size={28} className="mor-part-attendance-icon" aria-hidden="true" />
                <h2>Asistencia confirmada</h2>
                <p className="muted">Tu asistencia está registrada.</p>

                <Button variant="secondary" onClick={onCancel}>
                    <X size={20} aria-hidden="true" />
                    Cancelar asistencia
                </Button>

                <small>La lista de asistentes no es pública.</small>
            </Card>
        );
    }

    if (!registrationOpen) {
        return (
            <Card className="mor-part-attendance" aria-label="Asistencia">
                <CalendarDays size={28} className="mor-part-attendance-icon" aria-hidden="true" />
                <h2>Inscripción por confirmar</h2>
                <p className="muted">
                    Podrás confirmar tu asistencia cuando se publique la fecha y el lugar.
                </p>

                <Button variant="primary" disabled>
                    <Check size={20} aria-hidden="true" />
                    Confirmar mi asistencia
                </Button>

                <small>La lista de asistentes no es pública.</small>
            </Card>
        );
    }

    const soldOut = availableSpots !== null && availableSpots <= 0;

    return (
        <Card className="mor-part-attendance" aria-label="Asistencia">
            <CalendarDays size={28} className="mor-part-attendance-icon" aria-hidden="true" />
            <h2>{soldOut ? 'Cupos agotados' : '¿Contamos contigo?'}</h2>
            <p className="muted">
                {soldOut
                    ? 'Ya no quedan cupos disponibles.'
                    : `${availableSpots} de ${capacity} cupos disponibles`}
            </p>

            <Button variant="primary" disabled={soldOut} onClick={onConfirm}>
                <Check size={20} aria-hidden="true" />
                Confirmar mi asistencia
            </Button>

            <small>La lista de asistentes no es pública.</small>
        </Card>
    );
}