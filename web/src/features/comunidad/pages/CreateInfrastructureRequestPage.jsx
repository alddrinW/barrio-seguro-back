import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Check } from 'lucide-react';

import { Button } from '../../../shared/components/Button.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { useToast } from '../../../shared/components/toastContext.js';
import { InfrastructureForm } from '../components/InfrastructureForm.jsx';
import { ReviewRequestModal } from '../modals/ReviewRequestModal.jsx';
import { createSampleValues, validateRequest } from '../data/mockInfrastructure.js';
import { iconLink, page } from '../ui.js';
import { useStartedState } from '../useStartedState.js';

// COMUNIDAD 46 · Crear solicitud de obra y 46A · Revisar solicitud.
// `initialModal`: 'review' abre la revisión al cargar (46A).
export default function CreateInfrastructureRequestPage({
  initialModal = null,
  listHref = '?pantalla=sol',
}) {
  const toast = useToast();
  const [values, setValues] = useState(createSampleValues);
  const [errors, setErrors] = useState({});
  const [reviewing, setReviewing] = useStartedState(initialModal === 'review' ? true : null);

  function review(event) {
    event.preventDefault();
    const found = validateRequest(values);
    setErrors(found);
    if (Object.keys(found).length === 0) setReviewing(true);
  }

  function publish() {
    setReviewing(null);
    toast.show({
      tone: 'success',
      title: 'Propuesta publicada (simulación)',
      message: 'Entorno visual: no se publicó nada real.',
    });
  }

  return (
    <section className={page} aria-labelledby="comunidad-create-heading">
      <h1 id="comunidad-create-heading" className="m-0">Crear solicitud de obra</h1>

      <div>
        <Link to={listHref} aria-label="Volver a solicitudes" className={iconLink}>
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
      </div>

      <form onSubmit={review} noValidate className={page}>
        <InfrastructureForm values={values} errors={errors} onChange={setValues} />

        <div className="flex flex-wrap justify-between gap-3">
          <Link to={listHref} className={buttonStyles('secondary')}>Cancelar</Link>
          <Button type="submit">
            <Check size={18} aria-hidden="true" />
            Revisar solicitud
          </Button>
        </div>
      </form>

      <ReviewRequestModal
        open={reviewing === true}
        onClose={() => setReviewing(null)}
        onConfirm={publish}
      />
    </section>
  );
}
