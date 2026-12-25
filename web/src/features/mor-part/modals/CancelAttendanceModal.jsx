import { ConfirmDialog } from '../../../shared/components/ConfirmDialog.jsx';

// 32A · Cancelar asistencia. Usa el diálogo compartido (<dialog> nativo del UI Kit).
export default function CancelAttendanceModal({ open, onClose, onConfirm }) {
    return (
        <ConfirmDialog
            open={open}
            onCancel={onClose}
            onConfirm={onConfirm}
            title="Cancelar asistencia"
            message="Se liberará tu cupo para otro vecino. ¿Deseas cancelar tu asistencia?"
            confirmLabel="Cancelar asistencia"
            cancelLabel="Cancelar"
        />
    );
}