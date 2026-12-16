import { useState } from 'react';
import { ArrowLeft, Check, MapPin, ShieldCheck, UserRound, X } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';

export default function ReviewResidencePage({ resident, onBack }) {
  const [decision, setDecision] = useState(null);

  return (
    <div className="grid gap-6">
      <button
        type="button"
        className="flex w-fit items-center gap-2 rounded-lg border-0 bg-transparent p-2 font-semibold text-primary"
        onClick={onBack}
      >
        <ArrowLeft size={20} aria-hidden="true" />
        Volver a validación
      </button>

      <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(300px,.6fr)] gap-6 max-[900px]:grid-cols-1">
        <Card>
          <div className="mb-6 flex items-start gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
              <UserRound size={28} aria-hidden="true" />
            </span>
            <div>
              <h2 className="mb-1">{resident.name}</h2>
              <p className="text-muted">Solicitud {resident.id} · Enviada {resident.submittedAt}</p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 max-[620px]:grid-cols-1">
            <div>
              <dt className="text-sm font-semibold text-muted">Cédula</dt>
              <dd className="mt-1">{resident.cedula}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-muted">Sector</dt>
              <dd className="mt-1">{resident.sector}</dd>
            </div>
            <div className="col-span-2 max-[620px]:col-span-1">
              <dt className="text-sm font-semibold text-muted">Dirección declarada</dt>
              <dd className="mt-1 flex items-center gap-2">
                <MapPin size={18} className="text-primary" aria-hidden="true" />
                {resident.address}
              </dd>
            </div>
          </dl>

          <section className="mt-6 border-t border-line pt-6" aria-labelledby="evidence-title">
            <h2 id="evidence-title" className="mb-4">Documentos adjuntos</h2>
            <div className="grid grid-cols-2 gap-4 max-[620px]:grid-cols-1">
              <button type="button" className="min-h-32 rounded-lg border border-line bg-canvas p-4 text-left text-primary">
                <strong className="block text-ink">Cédula de identidad</strong>
                <small>Documento · Verificado visualmente</small>
              </button>
              <button type="button" className="min-h-32 rounded-lg border border-line bg-canvas p-4 text-left text-primary">
                <strong className="block text-ink">Comprobante de domicilio</strong>
                <small>PDF · Pendiente de comprobación</small>
              </button>
            </div>
          </section>
        </Card>

        <Card>
          <span className="mb-4 grid size-11 place-items-center rounded-lg bg-primary-soft text-primary">
            <ShieldCheck size={24} aria-hidden="true" />
          </span>
          <h2>Decisión de pertenencia</h2>
          <p className="text-muted">Confirma si la dirección corresponde al sector declarado por la persona.</p>

          <div className="grid gap-3">
            <button
              type="button"
              className={buttonStyles('primary', 'w-full')}
              onClick={() => setDecision('approved')}
            >
              <Check size={20} aria-hidden="true" />
              Confirmar pertenencia
            </button>
            <button
              type="button"
              className={buttonStyles('danger', 'w-full')}
              onClick={() => setDecision('rejected')}
            >
              <X size={20} aria-hidden="true" />
              Rechazar solicitud
            </button>
          </div>
        </Card>
      </div>

      {decision && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/35 p-4" role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="decision-title"
            className="w-full max-w-md rounded-xl border border-line bg-surface p-6 shadow-dialog"
          >
            <h2 id="decision-title">
              {decision === 'approved' ? 'Pertenencia confirmada' : 'Solicitud rechazada'}
            </h2>
            <p className="text-muted">
              {decision === 'approved'
                ? `La dirección de ${resident.name} fue marcada como válida.`
                : `La solicitud de ${resident.name} quedó marcada para corrección.`}
            </p>
            <button
              type="button"
              className={buttonStyles('primary', 'w-full')}
              onClick={onBack}
            >
              Volver a la lista
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
