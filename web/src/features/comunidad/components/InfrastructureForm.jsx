import { useState } from 'react';
import { AlertTriangle, Camera, Crosshair, Link2, X } from 'lucide-react';

import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import { IconButton } from '../../../shared/components/IconButton.jsx';
import { Select } from '../../../shared/components/Select.jsx';
import { TextArea } from '../../../shared/components/TextArea.jsx';
import {
  MAX_IMAGES,
  SAMPLE_LOCATION,
  WORK_CATEGORIES,
  isValidLink,
} from '../data/mockInfrastructure.js';
import { formColumns } from '../ui.js';

// Formulario de la pantalla 46. Las imágenes y los enlaces son simulados: no se sube nada.
export function InfrastructureForm({ values, errors, onChange }) {
  const [linkError, setLinkError] = useState('');
  const text = (key) => (event) => onChange({ ...values, [key]: event.target.value });

  function addImage() {
    if (values.images.length >= MAX_IMAGES) return;
    const id = values.images.reduce((max, image) => Math.max(max, image.id), 0) + 1;
    onChange({ ...values, images: [...values.images, { id, name: `imagen-${id}.jpg` }] });
  }

  function removeImage(id) {
    onChange({ ...values, images: values.images.filter((image) => image.id !== id) });
  }

  function addLink() {
    const link = values.linkDraft.trim();
    if (!isValidLink(link)) {
      setLinkError('Usa un enlace que empiece con https://');
      return;
    }
    setLinkError('');
    onChange({ ...values, links: [...values.links, link], linkDraft: '' });
  }

  function removeLink(link) {
    onChange({ ...values, links: values.links.filter((item) => item !== link) });
  }

  return (
    <div className={formColumns}>
      <Card>
        <h2>Datos de la propuesta</h2>

        <Field
          label="Título"
          required
          maxLength={80}
          value={values.title}
          onChange={text('title')}
          error={errors.title}
        />
        <small className="-mt-2 mb-4 block">Máximo 80 caracteres.</small>

        <Select
          label="Categoría de obra"
          required
          placeholder="Selecciona una categoría"
          options={WORK_CATEGORIES}
          value={values.category}
          onChange={text('category')}
          error={errors.category}
        />

        <TextArea
          label="Descripción"
          required
          rows={5}
          value={values.description}
          onChange={text('description')}
          error={errors.description}
        />
        <small className="-mt-2 mb-4 block">Mínimo 20 caracteres.</small>

        <div role="note" className="flex gap-3 rounded-lg border border-warning-border bg-warning-soft p-3 text-warning-text">
          <AlertTriangle size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
          <div>
            <strong>Propón una necesidad real</strong>
            <p className="m-0">
              Al alcanzar la meta de apoyos, la directiva prepara el expediente.
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <h2>Ubicación y evidencias</h2>

        <Field
          label="Ubicación geográfica"
          required
          value={values.location}
          onChange={text('location')}
          error={errors.location}
        />
        <Button
          variant="secondary"
          className="mb-1 w-full"
          onClick={() => onChange({ ...values, location: SAMPLE_LOCATION })}
        >
          <Crosshair size={18} aria-hidden="true" />
          Usar mi ubicación
        </Button>
        <small className="mb-4 block">Simulado: no se usa el GPS ni se guarda tu ubicación.</small>

        <p className="mb-1 font-semibold">Evidencias (opcional)</p>
        <div className="mb-2 rounded-lg border border-line bg-surface p-3 text-muted">
          {values.images.length === 0 ? (
            <span>Hasta {MAX_IMAGES} imágenes de 5 MB cada una</span>
          ) : (
            <ul className="m-0 grid list-none gap-2 p-0">
              {values.images.map((image) => (
                <li key={image.id} className="flex items-center justify-between gap-2 text-ink">
                  <span>{image.name}</span>
                  <IconButton label={`Quitar ${image.name}`} icon={X} onClick={() => removeImage(image.id)} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <Button
          variant="secondary"
          className="mb-4 w-full"
          disabled={values.images.length >= MAX_IMAGES}
          onClick={addImage}
        >
          <Camera size={18} aria-hidden="true" />
          Agregar imágenes
        </Button>

        <Field
          label="Enlace opcional"
          placeholder="https://…"
          value={values.linkDraft}
          onChange={text('linkDraft')}
          error={linkError}
        />
        {values.links.length > 0 && (
          <ul className="mb-2 grid list-none gap-2 p-0">
            {values.links.map((link) => (
              <li key={link} className="flex items-center justify-between gap-2">
                <span className="min-w-0 truncate">{link}</span>
                <IconButton label={`Quitar ${link}`} icon={X} onClick={() => removeLink(link)} />
              </li>
            ))}
          </ul>
        )}
        <Button variant="secondary" className="w-full" onClick={addLink}>
          <Link2 size={18} aria-hidden="true" />
          Agregar enlace
        </Button>
      </Card>
    </div>
  );
}
