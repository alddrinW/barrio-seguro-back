import { useState } from 'react';
import { Link } from 'react-router';
import {
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Info,
} from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { Field } from '../../../shared/components/Field.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import AccountStatus from '../components/AccountStatus.jsx';
import {
  ACCOUNT_STATUS,
  MOCK_ACC_USERS,
  MOCK_INVITATION_CODES,
  checkMockResidentValidation,
  maskCedula,
} from '../data/mockAcc.js';
import '../styles/acc.css';

const VALIDATION_DEMO_EXAMPLES = [
  ...MOCK_INVITATION_CODES.map((item) => ({
    id: `inv-${item.code}`,
    title: item.label,
    subtitle: `Código: ${item.code}`,
    badge: item.valid ? 'Válido' : 'Observado',
    tone: item.valid ? 'success' : 'warning',
    inviteCode: item.code,
    cedula: '',
  })),
  ...MOCK_ACC_USERS.filter((u) =>
    [ACCOUNT_STATUS.PENDIENTE, ACCOUNT_STATUS.RECHAZADO].includes(u.status)
  ).map((u) => ({
    id: `res-${u.id}`,
    title: `Solicitud de ${u.fullName}`,
    subtitle: `Cédula ${maskCedula(u.cedula)} · ${u.sector}`,
    badge: u.status === ACCOUNT_STATUS.PENDIENTE ? 'Pendiente' : 'Rechazada',
    tone: u.status === ACCOUNT_STATUS.PENDIENTE ? 'warning' : 'danger',
    inviteCode: '',
    cedula: u.cedula,
  })),
];

/**
 * Pantalla ACC 05 · Validar morador: valida código de invitación del sector
 * o consulta el estado de una solicitud vecinal por cédula.
 */
export default function ResidentValidationPage({
  registerPath = '/dev/acc?vista=registro',
  loginPath = '/dev/acc?vista=iniciar-sesion',
  welcomePath = '/dev/acc?vista=bienvenida',
  onContinueWithInvitation,
  onGoRegister,
  onGoLogin,
  onGoWelcome,
}) {
  const [inviteCode, setInviteCode] = useState('');
  const [cedula, setCedula] = useState('');
  const [errors, setErrors] = useState({});
  const [feedbackError, setFeedbackError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [validInvitation, setValidInvitation] = useState(null);
  const [matchedUser, setMatchedUser] = useState(null);

  function handleCodeChange(event) {
    setInviteCode(event.target.value.toUpperCase());
    if (errors.inviteCode) {
      setErrors((prev) => ({ ...prev, inviteCode: undefined }));
    }
    if (feedbackError) {
      setFeedbackError('');
    }
  }

  function handleCedulaChange(event) {
    setCedula(event.target.value);
    if (errors.cedula) {
      setErrors((prev) => ({ ...prev, cedula: undefined }));
    }
    if (feedbackError) {
      setFeedbackError('');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    setInfoNotice('');

    const result = checkMockResidentValidation({ inviteCode, cedula });

    if (!result.ok) {
      setErrors(result.errors || {});
      setFeedbackError(
        result.message || 'Revisa los datos ingresados para validar.'
      );
      return;
    }

    setErrors({});
    setFeedbackError('');

    if (result.type === 'status') {
      if (result.user.status === ACCOUNT_STATUS.ACTIVO) {
        setInfoNotice(
          `La cuenta de ${result.user.fullName} ya se encuentra verificada. Puedes iniciar sesión directamente.`
        );
        return;
      }
      setMatchedUser(result.user);
      return;
    }

    setValidInvitation(result.invitation);
  }

  function fillExample(example) {
    setInviteCode(example.inviteCode);
    setCedula(example.cedula);
    setErrors({});
    setFeedbackError('');
    setInfoNotice(
      `Ejemplo cargado (${example.title}). Pulsa «Validar» para ver el flujo.`
    );
  }

  function resetValidation() {
    setValidInvitation(null);
    setMatchedUser(null);
    setErrors({});
    setFeedbackError('');
    setInfoNotice('');
  }

  if (matchedUser) {
    return (
      <section aria-label="Estado de validación del morador">
        <AccountStatus
          key={`${matchedUser.id}-${matchedUser.status}`}
          status={matchedUser.status}
          user={matchedUser}
          onBackToLogin={onGoLogin}
          onBackToWelcome={onGoWelcome}
        />

        <div className="acc-status-card mt-3 text-center">
          <button
            type="button"
            className="acc-text-link"
            onClick={resetValidation}
          >
            Consultar otro código o cédula
          </button>
        </div>
      </section>
    );
  }

  if (validInvitation) {
    return (
      <section aria-labelledby="acc-invite-valid-title">
        <Card className="acc-status-card">
          <div className="acc-status-header">
            <span
              className="acc-status-icon acc-status-icon--success"
              aria-hidden="true"
            >
              <CheckCircle2 size={26} />
            </span>

            <div className="acc-status-heading">
              <div>
                <Status tone="success">Código válido</Status>
              </div>
              <h2 id="acc-invite-valid-title">
                Pertenencia confirmada para {validInvitation.sector.name}
              </h2>
            </div>
          </div>

          <p>
            Tu código <strong>{validInvitation.code}</strong> pertenece a{' '}
            <strong>
              {validInvitation.sector.name} · {validInvitation.sector.city}
            </strong>
            . Continúa con tu registro para asociarlo automáticamente.
          </p>

          <div className="acc-status-summary">
            <p>
              <strong>Vigencia:</strong> hasta {validInvitation.expiresAt}
            </p>
            <p className="text-muted">
              <strong>Usos disponibles:</strong> {validInvitation.remainingUses}
            </p>
          </div>

          <div className="acc-status-actions">
            {onContinueWithInvitation ? (
              <Button
                variant="primary"
                onClick={() => onContinueWithInvitation(validInvitation)}
              >
                Continuar a Crear cuenta
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
            ) : (
              <Link to={registerPath} className={buttonStyles('primary')}>
                Continuar a Crear cuenta
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            )}

            <Button variant="secondary" onClick={resetValidation}>
              Validar otro código
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section
      className="acc-login-shell"
      aria-labelledby="acc-validation-title"
    >
      <Card>
        <header className="acc-auth-header">
          <span className="text-sm font-bold text-primary">
            ACC 05 · Validar morador
          </span>
          <h1 id="acc-validation-title">Validar pertenencia</h1>
          <p>
            Comprueba un código de invitación comunitario o consulta el estado
            de tu solicitud con tu cédula.
          </p>
        </header>

        {feedbackError && (
          <div className="acc-alert acc-alert--error" role="alert">
            <AlertCircle size={20} aria-hidden="true" />
            <p>{feedbackError}</p>
          </div>
        )}

        {infoNotice && (
          <div
            className="acc-alert acc-alert--info"
            role="status"
            aria-live="polite"
          >
            <Info size={20} aria-hidden="true" />
            <p>{infoNotice}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <Field
            label="Código de invitación"
            type="text"
            placeholder="INV-JIPIRO-2026"
            hint="Entregado por la directiva o un vecino autorizado de tu sector."
            value={inviteCode}
            onChange={handleCodeChange}
            error={errors.inviteCode}
          />

          <Field
            label="Cédula de identidad (para consultar estado)"
            type="text"
            inputMode="numeric"
            placeholder="1102345678"
            hint="Opcional si solo deseas validar un código de invitación."
            value={cedula}
            onChange={handleCedulaChange}
            error={errors.cedula}
          />

          <div className="acc-form-actions">
            <Button type="submit" variant="primary">
              <ShieldCheck size={20} aria-hidden="true" />
              Validar
            </Button>
          </div>
        </form>

        <nav className="acc-form-links" aria-label="Opciones de validación">
          {onGoRegister ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoRegister}
            >
              Ir a Crear cuenta
            </button>
          ) : (
            <Link to={registerPath} className="acc-text-link">
              Ir a Crear cuenta
            </Link>
          )}

          {onGoLogin ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoLogin}
            >
              <ArrowLeft size={17} aria-hidden="true" />
              Iniciar sesión
            </button>
          ) : (
            <Link to={loginPath} className="acc-text-link">
              <ArrowLeft size={17} aria-hidden="true" />
              Iniciar sesión
            </Link>
          )}

          {onGoWelcome ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoWelcome}
            >
              Bienvenida
            </button>
          ) : (
            <Link to={welcomePath} className="acc-text-link">
              Bienvenida
            </Link>
          )}
        </nav>
      </Card>

      <details className="acc-demo-drawer">
        <summary>
          <span>
            Códigos y solicitudes de prueba ({VALIDATION_DEMO_EXAMPLES.length})
          </span>
          <ChevronDown size={18} aria-hidden="true" />
        </summary>

        <div className="acc-demo-drawer-body">
          <p>
            Herramienta de QA visual. Selecciona un escenario ficticio para
            comprobar códigos activos, vencidos o solicitudes pendientes.
          </p>

          <div className="acc-demo-list">
            {VALIDATION_DEMO_EXAMPLES.map((example) => (
              <button
                key={example.id}
                type="button"
                className="acc-demo-user"
                onClick={() => fillExample(example)}
              >
                <span className="acc-demo-user-info">
                  <strong>{example.title}</strong>
                  <small className="text-muted">{example.subtitle}</small>
                </span>
                <Status tone={example.tone}>{example.badge}</Status>
              </button>
            ))}
          </div>

          <p className="acc-demo-note">
            Datos exclusivamente ficticios. No se consulta ningún servicio real.
          </p>
        </div>
      </details>
    </section>
  );
}
