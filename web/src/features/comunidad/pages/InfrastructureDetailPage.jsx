import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, Camera, Check, Heart, Link2, X } from 'lucide-react';

import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
import { IconButton } from '../../../shared/components/IconButton.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { RequestStatusBadge } from '../components/RequestStatusBadge.jsx';
import { SupportProgress } from '../components/SupportProgress.jsx';
import { ConfirmSupportModal } from '../modals/ConfirmSupportModal.jsx';
import { canSupport, getRequestById } from '../data/mockInfrastructure.js';
import { iconLink, page } from '../ui.js';
import { useStartedState } from '../useStartedState.js';

// COMUNIDAD 47 · Detalle y apoyo, 47A · Confirmar apoyo y 47B · Apoyo registrado.
// La solicitud se elige con ?solicitud=<id> (por defecto, la de iluminación).
// `initialModal`: 'support' abre la confirmación (47A). `initialSupported` muestra el apoyo ya registrado (47B).
export default function InfrastructureDetailPage({
  initialModal = null,
  initialSupported = false,
  listHref = '?pantalla=sol',
}) {
  const toast = useToast();
  const [params] = useSearchParams();
  const request = getRequestById(params.get('solicitud') ?? 'obra-1');

  const [supported, setSupported] = useState(initialSupported);
  const [notice, setNotice] = useState(initialSupported);
  const [confirming, setConfirming] = useStartedState(initialModal === 'support' ? true : null);

  if (!request) {
    return (
      <section className={page}>
        <h1 className="m-0">Detalle de solicitud de obra</h1>
        <Card>
          <p className="m-0 text-muted">No encontramos esta solicitud.</p>
        </Card>
      </section>
    );
  }

  const current = request.supports.current + (supported ? 1 : 0);
  const shown = { ...request, supports: { ...request.supports, current } };
  const open = canSupport(request, supported);

  function confirmSupport() {
    setConfirming(null);
    setSupported(true);
    setNotice(true);
  }

  function previewEvidence() {
    toast.show({
      tone: 'neutral',
      title: 'Vista previa no disponible',
      message: 'En la demostración no se abren archivos ni enlaces.',
    });
  }

  let buttonLabel = 'Apoyar solicitud';
  if (supported) buttonLabel = 'Apoyo registrado';
  else if (!open) buttonLabel = 'Recolección finalizada';

  return (
    <section className={page} aria-labelledby="comunidad-request-heading">
      <h1 id="comunidad-request-heading" className="m-0">Detalle de solicitud de obra</h1>

      <div>
        <Link to={listHref} aria-label="Volver a solicitudes" className={iconLink}>
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
      </div>

      {notice && (
        <div role="status" className="flex items-center gap-3 rounded-xl border border-success bg-success-soft px-4 py-3 text-success">
          <Check size={22} aria-hidden="true" />
          <div className="flex-1">
            <strong>Apoyo registrado</strong>
            <p className="m-0 text-ink">El contador se actualiza tras confirmar el registro.</p>
          </div>
          <IconButton label="Cerrar aviso" icon={X} onClick={() => setNotice(false)} />
        </div>
      )}

      <div className="grid items-start gap-4 grid-cols-[minmax(0,1fr)_340px] max-[900px]:grid-cols-1">
        <Card>
          <RequestStatusBadge status={request.status} />
          <h2 className="mt-3 mb-6 text-2xl">{request.title}</h2>

          <h3 className="mb-1 text-base">Descripción del problema</h3>
          <p className="mb-6">{request.description}</p>

          <dl className="m-0 mb-6 grid gap-4">
            <div>
              <dt><small className="font-bold">Ubicación</small></dt>
              <dd className="m-0">{request.location}</dd>
            </div>
            <div>
              <dt><small className="font-bold">Categoría</small></dt>
              <dd className="m-0">{request.category}</dd>
            </div>
            <div>
              <dt><small className="font-bold">Creada por</small></dt>
              <dd className="m-0">{request.createdBy}</dd>
            </div>
          </dl>

          <h3 className="mb-2 text-base">Evidencias</h3>
          <div className="flex flex-wrap gap-3">
            {request.evidences.map((evidence) => (
              <Button key={evidence.id} variant="secondary" onClick={previewEvidence}>
                {evidence.kind === 'link'
                  ? <Link2 size={18} aria-hidden="true" />
                  : <Camera size={18} aria-hidden="true" />}
                {evidence.label}
              </Button>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="mb-3 text-lg">Respaldo ciudadano</h2>
          <SupportProgress current={shown.supports.current} goal={shown.supports.goal} />

          <Button className="mt-4 w-full" disabled={!open} onClick={() => setConfirming(true)}>
            <Heart size={18} aria-hidden="true" />
            {buttonLabel}
          </Button>

          <small className="mt-3 block">
            Un apoyo por vecino verificado. Al llegar a la meta, la directiva prepara el expediente.
          </small>
        </Card>
      </div>

      <ConfirmSupportModal
        open={confirming === true}
        onClose={() => setConfirming(null)}
        onConfirm={confirmSupport}
        topic={request.topic}
      />
    </section>
  );
}
