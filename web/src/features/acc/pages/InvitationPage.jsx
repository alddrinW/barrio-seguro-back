import { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock3, Copy, Info, Link2, ShieldCheck, XCircle } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import {
  MOCK_COMMUNITY_INVITATIONS,
  validateCommunityInvitation,
} from '../data/mockAcc.js';

const stateMeta = {
  valid: { tone: 'success', label: 'Invitación válida', Icon: CheckCircle2 },
  pending: { tone: 'warning', label: 'Confirmación pendiente', Icon: Clock3 },
  expired: { tone: 'danger', label: 'Invitación expirada', Icon: XCircle },
  invalid: { tone: 'danger', label: 'Invitación inválida', Icon: AlertCircle },
};

/** ACC 27 · Validación visual local de invitaciones comunitarias. */
export default function InvitationPage() {
  const [invitationValue, setInvitationValue] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setResult(validateCommunityInvitation(invitationValue));
    setCopied('');
  }

  function loadExample(code) {
    setInvitationValue(code);
    setResult(validateCommunityInvitation(code));
    setCopied('');
  }

  async function handleCopy(code) {
    try {
      await navigator.clipboard?.writeText(code);
      setCopied(`Código ${code} copiado localmente.`);
    } catch {
      setCopied(`Código de prueba: ${code}`);
    }
  }

  const meta = result ? stateMeta[result.status] || stateMeta.invalid : null;
  const ResultIcon = meta?.Icon;

  return (
    <section className="acc-invitation-shell" aria-labelledby="acc-invitation-title">
      <header className="acc-auth-header">
        <span className="text-sm font-bold text-primary">ACC 27 · Invitación comunitaria</span>
        <h1 id="acc-invitation-title">Valida tu invitación</h1>
        <p>Ingresa el código o el identificador recibido de la directiva. Esta es una validación visual con datos ficticios.</p>
      </header>

      {copied && (
        <div className="acc-alert acc-alert--info" role="status">
          <Info size={20} aria-hidden="true" />
          <p>{copied}</p>
        </div>
      )}

      <div className="acc-invitation-layout">
        <Card>
          <form onSubmit={handleSubmit} noValidate>
            <Field
              label="Código o enlace de invitación"
              name="community-invitation"
              placeholder="Ej. INV-JIPIRO-FAM-01"
              value={invitationValue}
              onChange={(event) => setInvitationValue(event.target.value)}
              hint="Los códigos de ejemplo usan el dominio y datos ficticios de la aplicación."
              required
            />
            <div className="acc-form-actions">
              <Button type="submit" variant="primary">
                <ShieldCheck size={18} aria-hidden="true" />
                Validar invitación
              </Button>
            </div>
          </form>

          {result && (
            <div className={`acc-invitation-result acc-invitation-result--${result.status}`} role={result.valid ? 'status' : 'alert'}>
              <div className="acc-invitation-result__header">
                <span className={`acc-status-icon acc-status-icon--${meta.tone}`} aria-hidden="true"><ResultIcon size={24} /></span>
                <div>
                  <Status tone={meta.tone}>{meta.label}</Status>
                  <h2>{result.message}</h2>
                </div>
              </div>
              {result.invitation && (
                <dl className="acc-invitation-result__details">
                  <div><dt>Sector</dt><dd>{result.invitation.sector}</dd></div>
                  <div><dt>Vigencia</dt><dd>{result.invitation.expiresAt || 'No disponible'}</dd></div>
                  <div><dt>Usos disponibles</dt><dd>{result.invitation.usesRemaining}</dd></div>
                </dl>
              )}
              {result.status === 'valid' && <p className="text-success">Puedes continuar con el registro del integrante de la comunidad.</p>}
              {result.status === 'pending' && <p className="text-warning">La invitación todavía no habilita un registro; espera la confirmación de la directiva.</p>}
            </div>
          )}
        </Card>

        <Card className="acc-invitation-examples">
          <h2>Escenarios de prueba</h2>
          <p className="text-muted">Carga cualquiera de estos datos locales para revisar cada estado visual.</p>
          <div className="acc-invitation-example-list">
            {MOCK_COMMUNITY_INVITATIONS.map((invitation) => {
              const invitationMeta = stateMeta[invitation.status];
              return (
                <div key={invitation.id} className="acc-invitation-example">
                  <div>
                    <strong>{invitation.label}</strong>
                    <code>{invitation.code}</code>
                    <Status tone={invitationMeta.tone}>{invitationMeta.label}</Status>
                  </div>
                  <div className="acc-invitation-example__actions">
                    <Button variant="secondary" onClick={() => loadExample(invitation.code)}>Cargar</Button>
                    <button type="button" className="acc-icon-button" onClick={() => handleCopy(invitation.code)} aria-label={`Copiar ${invitation.code}`}><Copy size={17} aria-hidden="true" /></button>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="acc-demo-note"><Link2 size={15} aria-hidden="true" />No se consulta ni comparte ningún endpoint real.</p>
        </Card>
      </div>
    </section>
  );
}