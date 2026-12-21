import { useState } from 'react';
import { ArrowLeft, CalendarDays, MapPin, Send, UserRound } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';

export default function AvisoDetailPage({ aviso, onBack }) {
  const [published, setPublished] = useState(aviso.status === 'Publicado');

  return (
    <div className="grid gap-6">
      <button type="button" className="flex w-fit items-center gap-2 rounded-lg border-0 bg-transparent p-2 font-semibold text-primary" onClick={onBack}>
        <ArrowLeft size={20} aria-hidden="true" />
        Volver a avisos
      </button>

      <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(280px,.6fr)] gap-6 max-[900px]:grid-cols-1">
        <Card>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <small>{aviso.id}</small>
              <h2 className="mt-1 text-2xl">{aviso.title}</h2>
            </div>
            <Status tone={published ? 'success' : 'warning'}>{published ? 'Publicado' : 'Pendiente'}</Status>
          </div>

          <p className="rounded-lg border border-line bg-canvas p-4">
            Información comunitaria dirigida a los moradores del sector. Este contenido es una simulación visual y podrá reemplazarse por el texto real del aviso.
          </p>

          <dl className="grid grid-cols-2 gap-5 max-[620px]:grid-cols-1">
            <div><dt className="text-sm font-semibold text-muted">Alcance</dt><dd className="mt-1 flex items-center gap-2"><MapPin size={18} />{aviso.sector}</dd></div>
            <div><dt className="text-sm font-semibold text-muted">Fecha</dt><dd className="mt-1 flex items-center gap-2"><CalendarDays size={18} />{aviso.date}</dd></div>
            <div><dt className="text-sm font-semibold text-muted">Autor</dt><dd className="mt-1 flex items-center gap-2"><UserRound size={18} />{aviso.author}</dd></div>
            <div><dt className="text-sm font-semibold text-muted">Prioridad</dt><dd className="mt-1">{aviso.priority}</dd></div>
          </dl>
        </Card>

        <Card>
          <h2>Estado del aviso</h2>
          <ol className="mb-6 grid gap-4 pl-0 list-none">
            {['Creado', 'Revisión', 'Publicado'].map((step, index) => (
              <li key={step} className="flex items-center gap-3">
                <span className={`grid size-8 place-items-center rounded-full ${index < (published ? 3 : 2) ? 'bg-primary text-white' : 'bg-neutral-soft text-muted'}`}>{index + 1}</span>
                <strong>{step}</strong>
              </li>
            ))}
          </ol>
          <button type="button" className={buttonStyles(published ? 'secondary' : 'primary', 'w-full')} onClick={() => setPublished((value) => !value)}>
            <Send size={20} aria-hidden="true" />
            {published ? 'Retirar publicación' : 'Publicar aviso'}
          </button>
        </Card>
      </div>
    </div>
  );
}
