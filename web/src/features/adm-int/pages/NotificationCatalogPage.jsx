import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
import { Empty, ErrorMessage } from '../../../shared/components/Feedback.jsx';
import { PageHeader } from '../../../shared/components/PageHeader.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { stack } from '../ui.js';

// Catálogo de mensajes del módulo: qué ve la persona en cada situación.
const MESSAGES = [
  { id: 'sent', label: 'Solicitud enviada', tone: 'success', title: 'Solicitud enviada', message: 'Esperamos la respuesta de la otra presidencia.' },
  { id: 'approved', label: 'Solicitud aprobada', tone: 'success', title: 'Vínculo aprobado', message: 'Ya pueden compartir alertas y mensajes.' },
  { id: 'rejected', label: 'Solicitud rechazada', tone: 'warning', title: 'Solicitud rechazada', message: 'La otra presidencia no aceptó el vínculo.' },
  { id: 'network', label: 'Error de red', tone: 'danger', title: 'Sin conexión', message: 'No pudimos comunicarnos. Revisa tu internet e inténtalo de nuevo.' },
  { id: '403', label: 'Sin permiso (403)', tone: 'danger', title: 'No tienes permiso', message: 'Esta acción solo la puede hacer la presidencia del barrio.' },
  { id: '429', label: 'Demasiados intentos (429)', tone: 'warning', title: 'Espera un momento', message: 'Hiciste muchas acciones seguidas. Inténtalo de nuevo en 1 minuto.' },
];

// EST · Notificaciones y errores de ADM-INT, con botones para simularlos.
export default function NotificationCatalogPage() {
  const toast = useToast();
  return (
    <div className={stack}>
      <PageHeader code="ADM-INT EST" title="Notificaciones y errores" description="Mensajes que ve la persona en este módulo. Pulsa un botón para simularlo." />
      <Card>
        <h2>Avisos</h2>
        <div className="flex flex-wrap gap-3">
          {MESSAGES.map((item) => <Button key={item.id} variant="secondary" onClick={() => toast.show({ tone: item.tone, title: item.title, message: item.message })}>{item.label}</Button>)}
        </div>
      </Card>
      <Card><h2>Error de carga</h2><ErrorMessage onRetry={() => toast.show({ title: 'Reintento simulado' })}>No se pudieron cargar los datos del módulo.</ErrorMessage></Card>
      <Card><h2>Sin datos</h2><Empty title="Aún no hay actividad"><p>Cuando haya vínculos o mensajes, aparecerán aquí.</p></Empty></Card>
    </div>
  );
}
