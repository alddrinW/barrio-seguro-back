import ConsentField from './ConsentField.jsx';
import { coordinatorExample } from '../data/mockContacts.js';

export default function TrustedContactSelector({
  includeCoordinator,
  onCoordinatorChange,
  extraContact,
  onRequestExtra,
  onClearExtra,
  consent,
  onConsentChange,
  consentError,
}) {
  return (
    <div className="mor-cuid-people">
      <p>
        Tú siempre puedes entrar. Quien haga la visita también necesita permiso.
      </p>

      <label className="mor-cuid-check">
        <input
          type="checkbox"
          checked={includeCoordinator}
          onChange={(event) => onCoordinatorChange(event.target.checked)}
        />
        <span>
          {coordinatorExample.name} · {coordinatorExample.role}
        </span>
      </label>

      <label className="mor-cuid-check">
        <input
          type="checkbox"
          checked={Boolean(extraContact)}
          onChange={(event) => {
            if (event.target.checked) onRequestExtra();
            else onClearExtra();
          }}
        />
        <span>
          {extraContact
            ? `${extraContact.name} · Contacto de confianza`
            : 'Añadir un contacto de confianza'}
        </span>
      </label>

      <ConsentField
        id="watch-consent"
        checked={consent}
        error={consentError}
        onChange={(event) => onConsentChange(event.target.checked)}
      >
        Doy permiso a las personas elegidas solo para esta vigilancia.
      </ConsentField>
    </div>
  );
}
