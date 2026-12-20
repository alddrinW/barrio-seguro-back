import { useState } from 'react';

import { Button } from '../../../shared/components/Button.jsx';
import TrustedContactSelector from '../components/TrustedContactSelector.jsx';
import TrustedContactModal from '../modals/TrustedContactModal.jsx';
import { absenceSummary } from '../data/watchFormat.js';

export default function RequestWatchPage({
  draft,
  onEdit,
  onSubmit,
}) {
  const [includeCoordinator, setIncludeCoordinator] = useState(false);
  const [extraContact, setExtraContact] = useState(null);
  const [consent, setConsent] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [consentError, setConsentError] = useState('');
  const [selectionError, setSelectionError] = useState('');

  function handleSend() {
    const missingPerson = !includeCoordinator && !extraContact;
    const missingConsent = !consent;

    setSelectionError(
      missingPerson
        ? 'Elige al menos a una persona para esta vigilancia.'
        : '',
    );
    setConsentError(
      missingConsent
        ? 'Marca el permiso antes de enviar la solicitud.'
        : '',
    );

    if (missingPerson || missingConsent) return;

    onSubmit({ includeCoordinator, extraContact });
  }

  return (
    <div className="mor-cuid">
      <header className="mor-cuid-heading">
        <h1>Solicitar vigilancia</h1>
        <p>Revisa los datos y elige quién puede verlos.</p>
      </header>

      <div className="mor-cuid-stack">
        <section className="card mor-cuid-card">
          <h2>{draft.homeName.trim() || 'Vivienda principal'}</h2>
          <p>{absenceSummary(draft)}</p>
        </section>

        <section className="card mor-cuid-card">
          <h2>Personas con permiso</h2>

          {selectionError && (
            <p className="error-text" role="alert">{selectionError}</p>
          )}

          <TrustedContactSelector
            includeCoordinator={includeCoordinator}
            onCoordinatorChange={setIncludeCoordinator}
            extraContact={extraContact}
            onRequestExtra={() => setContactOpen(true)}
            onClearExtra={() => setExtraContact(null)}
            consent={consent}
            onConsentChange={(checked) => {
              setConsent(checked);
              if (checked) setConsentError('');
            }}
            consentError={consentError}
          />
        </section>

        <section className="mor-cuid-callout">
          <h2>Qué pasa al enviar</h2>
          <p>
            Quedará «En revisión». La vigilancia no empieza hasta que se confirme la asignación.
          </p>
        </section>
      </div>

      <div className="mor-cuid-actions">
        <Button onClick={handleSend}>Enviar solicitud</Button>
        <Button variant="secondary" onClick={onEdit}>Editar datos</Button>
      </div>

      <TrustedContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        onSave={(contact) => {
          setExtraContact(contact);
          setContactOpen(false);
          setSelectionError('');
        }}
      />

      <p className="mor-cuid-demo-note">
        Datos de demostración. El permiso de esta pantalla no autoriza una visita real.
      </p>
    </div>
  );
}
