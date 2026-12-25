import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';

import { Button } from '../../../../shared/components/Button.jsx';
import { buttonStyles } from '../../../../shared/components/buttonStyles.js';
import { PageHeader } from '../../../../shared/components/PageHeader.jsx';
import { useToast } from '../../../../shared/components/toastContext.js';
import { EventForm } from '../components/EventForm.jsx';
import { ReviewEventModal } from '../modals/ReviewEventModal.jsx';
import { SelectLocationModal } from '../modals/SelectLocationModal.jsx';
import {
  createSampleValues,
  editSampleValues,
  invalidSampleValues,
  validateEvent,
} from '../data/mockAdminEvents.js';
import { iconLink, stack } from '../ui.js';

const ENROLLED_IN_EDIT = 32;

// ADM-PART 17 · Crear evento, 29 · Validaciones y 18 · Editar evento (mismo formulario).
// `mode`: 'create' | 'edit'. `showValidation` abre el formulario con errores (29).
// `initialModal`: 'location' (17A) | 'review' (17B y 18A).
export default function CreateEventPage({
  mode = 'create',
  showValidation = false,
  initialModal = null,
  listHref = '?pantalla=16',
  manageHref = '?pantalla=19',
}) {
  const toast = useToast();
  const isEdit = mode === 'edit';
  const enrolled = isEdit ? ENROLLED_IN_EDIT : 0;

  const [values, setValues] = useState(() => {
    if (isEdit) return editSampleValues;
    return showValidation ? invalidSampleValues : createSampleValues;
  });
  const [errors, setErrors] = useState(() => (showValidation ? validateEvent(values, { mode, enrolled }) : {}));
  const [selectingLocation, setSelectingLocation] = useState(initialModal === 'location');
  const [reviewing, setReviewing] = useState(initialModal === 'review');

  const backHref = isEdit ? manageHref : listHref;

  function review(event) {
    event.preventDefault();
    const found = validateEvent(values, { mode, enrolled });
    setErrors(found);
    if (Object.keys(found).length === 0) setReviewing(true);
  }

  function pickLocation(locationId) {
    setValues((previous) => ({ ...previous, locationId }));
    setErrors((previous) => ({ ...previous, locationId: undefined }));
    setSelectingLocation(false);
  }

  function saveDraft() {
    toast.show({ tone: 'neutral', title: 'Borrador guardado (simulación)', message: 'Entorno visual: no se guardó nada real.' });
  }

  function confirm() {
    setReviewing(false);
    toast.show({
      tone: 'success',
      title: isEdit ? 'Cambios guardados (simulación)' : 'Evento publicado (simulación)',
      message: 'Entorno visual: no se guardó nada real.',
    });
  }

  return (
    <div className={stack}>
      <PageHeader code={`ADM-PART ${isEdit ? '18' : '17'}`} title={isEdit ? 'Editar evento' : 'Crear evento'} className="mb-0" />

      <div>
        <Link to={backHref} aria-label="Volver" className={iconLink}>
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
      </div>

      <form onSubmit={review} noValidate className={stack}>
        <EventForm
          values={values}
          errors={errors}
          onChange={setValues}
          mode={mode}
          enrolled={enrolled}
          onSelectLocation={() => setSelectingLocation(true)}
        />

        <div className="flex flex-wrap justify-between gap-3">
          <Link to={backHref} className={buttonStyles('secondary')}>Cancelar</Link>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={saveDraft}>Guardar borrador</Button>
            <Button type="submit">{isEdit ? 'Revisar y guardar' : 'Revisar y publicar'}</Button>
          </div>
        </div>
      </form>

      <SelectLocationModal
        open={selectingLocation}
        onClose={() => setSelectingLocation(false)}
        value={values.locationId}
        onSelect={pickLocation}
      />
      <ReviewEventModal open={reviewing} onClose={() => setReviewing(false)} onConfirm={confirm} mode={mode} />
    </div>
  );
}
