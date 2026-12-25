import { MapPin } from 'lucide-react';

import { Button } from '../../../../shared/components/Button.jsx';
import { Card } from '../../../../shared/components/Card.jsx';
import { Field } from '../../../../shared/components/Field.jsx';
import { Select } from '../../../../shared/components/Select.jsx';
import { TextArea } from '../../../../shared/components/TextArea.jsx';
import {
  EVENT_TYPES,
  LOCATIONS,
  SECTORS,
  VISIBILITY_OPTIONS,
} from '../data/mockAdminEvents.js';
import { formColumns, pairColumns } from '../ui.js';

const typeOptions = EVENT_TYPES.map(({ value, label }) => ({ value, label }));
const locationOptions = LOCATIONS.map(({ id, label }) => ({ value: id, label }));

// Formulario de las pantallas 17 (crear) y 18 (editar). En edición agrega el motivo del cambio.
export function EventForm({ values, errors, onChange, mode = 'create', enrolled = 0, onSelectLocation }) {
  const isEdit = mode === 'edit';
  const text = (key) => (event) => onChange({ ...values, [key]: event.target.value });

  return (
    <div className={formColumns}>
      <Card>
        <h2>Datos del evento</h2>

        <Field label="Título" required value={values.title} onChange={text('title')} error={errors.title} />
        <Select label="Tipo de evento" required placeholder="Selecciona un tipo" options={typeOptions} value={values.type} onChange={text('type')} error={errors.type} />
        <TextArea label="Descripción" required rows={4} value={values.description} onChange={text('description')} error={errors.description} />

        <div className={pairColumns}>
          <Field label="Inicio" required type="datetime-local" value={values.start} onChange={text('start')} error={errors.start} />
          <Field label="Fin" required type="datetime-local" value={values.end} onChange={text('end')} error={errors.end} />
        </div>
        <small className="block">
          Título: mínimo 5 caracteres. Descripción: mínimo 20. El fin debe ser posterior al inicio.
        </small>

        {isEdit && (
          <div className="mt-4">
            <Field
              label="Motivo del cambio"
              required
              value={values.reason}
              onChange={text('reason')}
              error={errors.reason}
              hint={`${enrolled} inscritos · No reduzcas el cupo por debajo de ${enrolled}.`}
            />
          </div>
        )}
      </Card>

      <Card>
        <h2>Ubicación y participación</h2>

        <Field label="Dirección / lugar" required value={values.place} onChange={text('place')} error={errors.place} />
        <Select label="Ubicación geográfica" required placeholder="Selecciona un punto" options={locationOptions} value={values.locationId} onChange={text('locationId')} error={errors.locationId} />
        <Button variant="secondary" className="mb-4 w-full" onClick={onSelectLocation}>
          <MapPin size={18} aria-hidden="true" />
          Seleccionar ubicación
        </Button>

        <div className={pairColumns}>
          <Select label="Barrio / sector" required placeholder="Selecciona" options={SECTORS} value={values.sector} onChange={text('sector')} error={errors.sector} />
          <Field label="Cupo máximo" required type="number" min="1" value={values.capacity} onChange={text('capacity')} error={errors.capacity} />
        </div>

        <Field label="Organizador / responsable" required value={values.organizer} onChange={text('organizer')} error={errors.organizer} />
        <Select label="Visibilidad" required options={VISIBILITY_OPTIONS} value={values.visibility} onChange={text('visibility')} />

        <small className="block">Las coordenadas se guardan al seleccionar un punto.</small>
      </Card>
    </div>
  );
}
