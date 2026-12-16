import { useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';

import { Button } from '../../../shared/components/Button.jsx';

// Usa <dialog> nativo: bloquea el fondo, atrapa el foco y cierra con Esc.
export default function CancelAttendanceModal({ open, onClose, onConfirm }) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={dialogRef}
            className="mor-part-modal"
            aria-labelledby="mor-part-cancel-title"
            onClose={onClose}
        >
            <div className="mor-part-modal-header">
                <h2 id="mor-part-cancel-title">Cancelar asistencia</h2>

                <button
                    type="button"
                    className="mor-part-icon-button"
                    aria-label="Cerrar"
                    onClick={onClose}
                >
                    <X size={22} aria-hidden="true" />
                </button>
            </div>

            <p>
                Se liberará tu cupo para otro vecino. ¿Deseas cancelar tu asistencia?
            </p>

            <div className="mor-part-modal-actions">
                <Button variant="secondary" onClick={onClose}>
                    Cancelar
                </Button>

                <Button variant="primary" onClick={onConfirm}>
                    <Check size={20} aria-hidden="true" />
                    Cancelar asistencia
                </Button>
            </div>
        </dialog>
    );
}