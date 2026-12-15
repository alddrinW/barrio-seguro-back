import { useState } from 'react';

import { Button } from '../../../shared/components/Button.jsx';
import ConsentField from '../components/ConsentField.jsx';
import NoticeBanner from '../components/NoticeBanner.jsx';
import ReviewHelpModal from '../modals/ReviewHelpModal.jsx';
import RevokeHelpPermissionModal from '../modals/RevokeHelpPermissionModal.jsx';
import { hasErrors } from '../data/watchFormat.js';
import {
  createHelpRequest,
  emptyHelpDraft,
  helpChannels,
  helpTypes,
  validateHelp,
} from '../data/helpFormat.js';

function SelectField({
  id,
  label,
  value,
  error,
  placeholder,
  options,
  onChange,
}) {
  const errorId = `${id}-error`;

  return (
    <div className="field">
      <label htmlFor={id}>{label} *</label>
      <select
        id={id}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <small className="error-text" id={errorId}>{error}</small>
      )}
    </div>
  );
}

export default function PrivateHelpPage({
  onEmergency,
  onGoHome,
  onBack,
}) {
  const [draft, setDraft] = useState(emptyHelpDraft);
  const [errors, setErrors] = useState({});
  const [review, setReview] = useState(null);
  const [notice, setNotice] = useState(null);
  const [received, setReceived] = useState(null);
  const [revokeOpen, setRevokeOpen] = useState(false);

  function update(partial) {
    setDraft((current) => ({ ...current, ...partial }));
    setErrors((current) => {
      const next = { ...current };
      Object.keys(partial).forEach((key) => {
        delete next[key];
      });
      return next;
    });
  }

  function handleReview(event) {
    event.preventDefault();
    const nextErrors = validateHelp(draft);
    setErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      const first = ['type', 'channel', 'consent'].find((field) => nextErrors[field]);
      document.getElementById(first === 'consent' ? 'help-consent' : `help-${first}`)?.focus();
      return;
    }

    setReview(createHelpRequest(draft));
  }

  return (
    <div className="mor-cuid">
      <header className="mor-cuid-heading">
        <h1>Pedir ayuda en privado</h1>
        <p>Dinos qué ayuda necesitas y cómo es seguro contactarte.</p>
      </header>

      {notice && (
        <NoticeBanner
          tone={notice.tone}
          title={notice.title}
          onDismiss={() => setNotice(null)}
        >
          {notice.body}
        </NoticeBanner>
      )}

      <div className="mor-cuid-stack">
        <section className="mor-cuid-callout">
          <h2>Tu solicitud no es pública</h2>
          <p>
            No publicamos tu nombre, dirección ni motivo. No esperes respuesta si hay peligro inmediato.
          </p>
        </section>

        <form onSubmit={handleReview} noValidate>
          <section className="card mor-cuid-card">
            <h2>Datos para pedir ayuda</h2>

            <div className="mor-cuid-grid">
              <SelectField
                id="help-type"
                label="Tipo de ayuda"
                placeholder="Elige un tipo"
                value={draft.type}
                error={errors.type}
                options={helpTypes}
                onChange={(type) => update({ type })}
              />

              <SelectField
                id="help-channel"
                label="Contacto seguro"
                placeholder="Elige un medio"
                value={draft.channel}
                error={errors.channel}
                options={helpChannels}
                onChange={(channel) => update({ channel })}
              />

              <div className="field mor-cuid-span-2">
                <label htmlFor="help-schedule">Horario seguro (opcional)</label>
                <input
                  id="help-schedule"
                  placeholder="Indica cuándo pueden contactarte"
                  autoComplete="off"
                  value={draft.schedule}
                  onChange={(event) => update({ schedule: event.target.value })}
                />
              </div>
            </div>
          </section>

          <section className="card mor-cuid-card" style={{ marginTop: '16px' }}>
            <h2>Tu permiso</h2>
            <ConsentField
              id="help-consent"
              checked={draft.consent}
              error={errors.consent}
              onChange={(event) => update({ consent: event.target.checked })}
            >
              Permito que la persona asignada lea mi solicitud y me contacte por esta vía. Puedes retirar el permiso.
            </ConsentField>
          </section>

          <div className="mor-cuid-actions">
            <Button type="submit">Revisar solicitud</Button>
            <Button type="button" variant="secondary" onClick={onEmergency}>
              Ir a Emergencia
            </Button>
            <Button type="button" variant="secondary" onClick={onGoHome}>
              Salir a Inicio
            </Button>
          </div>
        </form>

        {received && (
          <section className="card mor-cuid-card">
            <h2>{received.id} · {received.permission ? 'Recibida' : 'Permiso retirado'}</h2>
            <p>
              {received.typeLabel}. {received.channelLabel}. {received.schedule}.
            </p>
            {received.permission ? (
              <Button variant="secondary" onClick={() => setRevokeOpen(true)}>
                Retirar permiso
              </Button>
            ) : (
              <p>El permiso de ejemplo ya no está activo en esta pantalla.</p>
            )}
          </section>
        )}
      </div>

      <button type="button" className="mor-cuid-text-button" onClick={onBack}>
        Volver a Cuidar mi hogar
      </button>

      <ReviewHelpModal
        open={review !== null}
        draft={review}
        onClose={() => setReview(null)}
        onConfirm={() => {
          setReceived(review);
          setReview(null);
          setNotice({
            tone: 'success',
            title: 'Solicitud recibida',
            body: 'Quedó en esta pantalla como ejemplo. No se envió a ninguna persona.',
          });
        }}
        onExampleError={() => {
          setReview(null);
          setReceived(null);
          setNotice({
            tone: 'error',
            title: 'No se pudo enviar',
            body: 'El envío de ejemplo falló. Revisa los datos e inténtalo otra vez. Si hay peligro inmediato, llama al 911.',
          });
        }}
      />

      <RevokeHelpPermissionModal
        open={revokeOpen}
        onClose={() => setRevokeOpen(false)}
        onConfirm={() => {
          setReceived((current) => (
            current ? { ...current, permission: false } : current
          ));
          setRevokeOpen(false);
          setNotice({
            tone: 'success',
            title: 'Permiso retirado',
            body: 'La solicitud de ejemplo ya no comparte el permiso en esta pantalla.',
          });
        }}
      />

      <p className="mor-cuid-demo-note">
        Datos de demostración. La solicitud no sale del navegador.
      </p>
    </div>
  );
}
