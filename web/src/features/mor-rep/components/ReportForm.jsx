import { useId, useRef } from 'react';
import { Eye, Sparkles, RotateCcw, ClipboardCheck } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import CategorySelector from './CategorySelector.jsx';
import UrgencySelector from './UrgencySelector.jsx';
import EvidenceUploader from './EvidenceUploader.jsx';
import { getVisibilityById } from '../data/mockReports.js';

/**
 * Formulario principal de 10 · Nuevo aviso.
 */
export default function ReportForm({
  form,
  errors,
  attachments,
  onFieldChange,
  onAddFiles,
  onRemoveFile,
  onOpenVisibility,
  onFillDemo,
  onReset,
  onSubmitReview,
  visibilityTriggerRef,
}) {
  const descriptionId = useId();
  const notifyId = useId();
  const titleInputRef = useRef(null);
  const locationInputRef = useRef(null);
  const descriptionInputRef = useRef(null);

  const selectedVisibility = getVisibilityById(form.visibilityId);

  function handleFormSubmit(event) {
    event.preventDefault();
    const firstInvalidField = onSubmitReview();

    if (firstInvalidField === 'title') {
      titleInputRef.current?.focus();
    } else if (firstInvalidField === 'location') {
      locationInputRef.current?.focus();
    } else if (firstInvalidField === 'description') {
      descriptionInputRef.current?.focus();
    }
  }

  return (
    <form className="mor-rep-form" onSubmit={handleFormSubmit} noValidate>
      <Card>
        <div className="mor-rep-card-head">
          <div>
            <h2>1. Datos del aviso</h2>
            <p className="muted">
              Completa la información básica para que el barrio y la directiva comprendan lo
              ocurrido.
            </p>
          </div>

          <Button variant="secondary" onClick={onFillDemo}>
            <Sparkles size={18} aria-hidden="true" />
            Rellenar ejemplo
          </Button>
        </div>

        <Field
          ref={titleInputRef}
          label="Título breve del aviso"
          name="title"
          required
          maxLength={90}
          placeholder="Ej. Luminaria apagada frente al parque"
          hint="Máximo 90 caracteres."
          value={form.title}
          error={errors.title}
          onChange={(event) => onFieldChange('title', event.target.value)}
        />

        <CategorySelector
          value={form.categoryId}
          onChange={(categoryId) => onFieldChange('categoryId', categoryId)}
          error={errors.categoryId}
        />

        <UrgencySelector
          value={form.urgencyId}
          onChange={(urgencyId) => onFieldChange('urgencyId', urgencyId)}
          error={errors.urgencyId}
        />
      </Card>

      <Card>
        <h2>2. Ubicación y descripción</h2>

        <Field
          ref={locationInputRef}
          label="Referencia o dirección aproximada"
          name="location"
          required
          placeholder="Ej. Av. Salvador Bustamante Celi y pasaje Los Alamos"
          hint="Sector asignado: Jipiro · Loja (simulación)."
          value={form.location}
          error={errors.location}
          onChange={(event) => onFieldChange('location', event.target.value)}
        />

        <div className="field">
          <label htmlFor={descriptionId}>Descripción detallada *</label>
          <textarea
            ref={descriptionInputRef}
            id={descriptionId}
            name="description"
            rows={4}
            required
            className="mor-rep-textarea"
            placeholder="Describe qué sucedió, desde cuándo ocurre y cualquier detalle útil."
            value={form.description}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={
              errors.description ? `${descriptionId}-error` : `${descriptionId}-hint`
            }
            onChange={(event) => onFieldChange('description', event.target.value)}
          />
          <small id={`${descriptionId}-hint`}>
            Evita publicar datos personales de terceros sin autorización.
          </small>
          {errors.description && (
            <small className="error-text" id={`${descriptionId}-error`} role="alert">
              {errors.description}
            </small>
          )}
        </div>
      </Card>

      <Card>
        <h2>3. Evidencias y visibilidad</h2>

        <EvidenceUploader
          attachments={attachments}
          onAddFiles={onAddFiles}
          onRemoveFile={onRemoveFile}
        />

        <div className="mor-rep-visibility-box">
          <div className="mor-rep-visibility-summary">
            <span className="mor-rep-visibility-badge-icon" aria-hidden="true">
              <Eye size={20} />
            </span>
            <div>
              <strong>Visibilidad actual (11A): {selectedVisibility.label}</strong>
              <p className="muted">{selectedVisibility.description}</p>
            </div>
          </div>

          <Button
            ref={visibilityTriggerRef}
            variant="secondary"
            onClick={onOpenVisibility}
          >
            Cambiar visibilidad
          </Button>
        </div>

        <label className="mor-rep-checkbox" htmlFor={notifyId}>
          <input
            id={notifyId}
            type="checkbox"
            checked={form.notifyUpdates}
            onChange={(event) => onFieldChange('notifyUpdates', event.target.checked)}
          />
          <span>Recibir avisos visuales cuando cambie el estado de este reporte.</span>
        </label>
      </Card>

      <div className="mor-rep-form-actions">
        <Button variant="secondary" onClick={onReset}>
          <RotateCcw size={18} aria-hidden="true" />
          Limpiar formulario
        </Button>
        <Button type="submit" variant="primary">
          <ClipboardCheck size={18} aria-hidden="true" />
          Revisar aviso
        </Button>
      </div>
    </form>
  );
}
