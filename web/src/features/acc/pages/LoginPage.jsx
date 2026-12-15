import { useState } from 'react';
import { Link } from 'react-router';
import {
  Mail,
  IdCard,
  LogIn,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Info,
  KeyRound,
  UserPlus,
} from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { getResidentPath } from '../../../app/navigation/residentNavigation.js';
import PasswordField from '../components/PasswordField.jsx';
import AccountStatus from '../components/AccountStatus.jsx';
import {
  ACCESS_METHODS,
  ACCOUNT_STATUS,
  DEMO_PASSWORD_NOTE,
  MOCK_ACC_USERS,
  authenticateMockUser,
  sanitizeCedulaInput,
  validateLoginFields,
} from '../data/mockAcc.js';
import '../styles/acc.css';

const STATUS_BADGE_MAP = {
  [ACCOUNT_STATUS.ACTIVO]: { label: 'Activa', tone: 'success' },
  [ACCOUNT_STATUS.PENDIENTE]: { label: 'Pendiente', tone: 'warning' },
  [ACCOUNT_STATUS.RECHAZADO]: { label: 'Rechazada', tone: 'danger' },
  [ACCOUNT_STATUS.SUSPENDIDO]: { label: 'Suspendida', tone: 'danger' },
  [ACCOUNT_STATUS.INACTIVO]: { label: 'Inactiva', tone: 'neutral' },
};

/**
 * Pantalla ACC 02 · Iniciar sesión con selector de Correo electrónico o Cédula,
 * validaciones visuales, transición simulada a Inicio del morador y estados EST_01.
 */
export default function LoginPage({
  welcomePath = '/dev/acc?vista=bienvenida',
  registerPath = '/dev/acc?vista=registro',
  onGoWelcome,
  onGoRegister,
  onGoRecover,
}) {
  const [accessMethod, setAccessMethod] = useState(ACCESS_METHODS.EMAIL);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [authenticatedUser, setAuthenticatedUser] = useState(null);
  const [blockedUser, setBlockedUser] = useState(null);

  const isCedula = accessMethod === ACCESS_METHODS.CEDULA;
  const residentHomePath = getResidentPath('inicio');

  function switchMethod(nextMethod) {
    if (nextMethod === accessMethod) {
      return;
    }
    setAccessMethod(nextMethod);
    setIdentifier('');
    setErrors({});
    setAuthError('');
    setInfoNotice('');
  }

  function handleIdentifierChange(event) {
    const raw = event.target.value;
    const nextValue = isCedula ? sanitizeCedulaInput(raw) : raw;
    setIdentifier(nextValue);
    if (errors.identifier) {
      setErrors((prev) => ({ ...prev, identifier: undefined }));
    }
    if (authError) {
      setAuthError('');
    }
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value);
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: undefined }));
    }
    if (authError) {
      setAuthError('');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    setInfoNotice('');

    const validationErrors = validateLoginFields({
      accessMethod,
      identifier,
      password,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setAuthError('Revisa los campos marcados antes de continuar.');
      return;
    }

    const result = authenticateMockUser({
      accessMethod,
      identifier,
      password,
    });

    if (!result.ok && result.reason === 'credentials') {
      setErrors({});
      setAuthError(result.message);
      return;
    }

    if (!result.ok && result.reason === 'status') {
      setErrors({});
      setAuthError('');
      setBlockedUser(result.user);
      return;
    }

    setErrors({});
    setAuthError('');
    setAuthenticatedUser(result.user);
  }

  function fillDemoUser(user) {
    setIdentifier(isCedula ? sanitizeCedulaInput(user.cedula) : user.email);
    setPassword(user.password);
    setErrors({});
    setAuthError('');
    setInfoNotice(
      `Perfil ficticio cargado: ${user.fullName} (${STATUS_BADGE_MAP[user.status].label}). Pulsa «Ingresar» para probar.`
    );
  }

  function resetSessionView() {
    setAuthenticatedUser(null);
    setBlockedUser(null);
    setAuthError('');
    setErrors({});
    setInfoNotice('');
  }

  function handlePendingNavigation(callback, fallbackMessage) {
    if (callback) {
      callback();
      return;
    }
    setInfoNotice(fallbackMessage);
  }

  if (blockedUser) {
    return (
      <section aria-label="Estado de cuenta">
        <AccountStatus
          key={`${blockedUser.id}-${blockedUser.status}`}
          status={blockedUser.status}
          user={blockedUser}
          onBackToLogin={resetSessionView}
          onBackToWelcome={onGoWelcome}
        />
      </section>
    );
  }

  if (authenticatedUser) {
    return (
      <section aria-labelledby="acc-login-success-title">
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
                <Status tone="success">Acceso simulado</Status>
              </div>
              <h2 id="acc-login-success-title">
                Hola, {authenticatedUser.fullName}
              </h2>
            </div>
          </div>

          <p>
            Credenciales ficticias válidas ({authenticatedUser.roleLabel} ·{' '}
            {authenticatedUser.sector}). Puedes continuar a la vista previa de{' '}
            <strong>Inicio del morador</strong> sin sesión real de servidor.
          </p>

          <div className="acc-status-actions">
            <Link to={residentHomePath} className="button button--primary">
              Ir a Inicio del morador
              <ArrowRight size={18} aria-hidden="true" />
            </Link>

            <Button variant="secondary" onClick={resetSessionView}>
              Probar otro acceso
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section className="acc-login-shell" aria-labelledby="acc-login-title">
      <Card>
        <header className="acc-auth-header">
          <span className="eyebrow">ACC 02 · Iniciar sesión</span>
          <h1 id="acc-login-title">Iniciar sesión</h1>
          <p>Accede con tu correo electrónico o número de cédula.</p>
        </header>

        <div
          className="acc-method-switch"
          role="group"
          aria-label="Método de acceso"
        >
          <button
            type="button"
            className="acc-method-button"
            aria-pressed={!isCedula}
            onClick={() => switchMethod(ACCESS_METHODS.EMAIL)}
          >
            <Mail size={18} aria-hidden="true" />
            Correo electrónico
          </button>

          <button
            type="button"
            className="acc-method-button"
            aria-pressed={isCedula}
            onClick={() => switchMethod(ACCESS_METHODS.CEDULA)}
          >
            <IdCard size={18} aria-hidden="true" />
            Cédula
          </button>
        </div>

        {authError && (
          <div className="acc-alert acc-alert--error" role="alert">
            <AlertCircle size={20} aria-hidden="true" />
            <p>{authError}</p>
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
            label={isCedula ? 'Número de cédula' : 'Correo electrónico'}
            type={isCedula ? 'text' : 'email'}
            inputMode={isCedula ? 'numeric' : 'email'}
            autoComplete={isCedula ? 'username' : 'email'}
            placeholder={
              isCedula ? '1104567890' : 'ana.torres@barrioseguro.invalid'
            }
            hint={
              isCedula ? 'Ingresa los 10 dígitos de tu cédula.' : undefined
            }
            value={identifier}
            onChange={handleIdentifierChange}
            error={errors.identifier}
            required
          />

          <PasswordField
            label="Contraseña"
            autoComplete="current-password"
            placeholder="Ingresa tu contraseña"
            value={password}
            onChange={handlePasswordChange}
            error={errors.password}
            required
          />

          <div className="acc-form-actions">
            <Button type="submit" variant="primary">
              <LogIn size={20} aria-hidden="true" />
              Ingresar
            </Button>
          </div>
        </form>

        <nav className="acc-form-links" aria-label="Opciones de acceso">
          <button
            type="button"
            className="acc-text-link"
            onClick={() =>
              handlePendingNavigation(
                onGoRecover,
                'La vista 08 · Recuperar contraseña se implementará en la siguiente entrega de ACC.'
              )
            }
          >
            <KeyRound size={17} aria-hidden="true" />
            ¿Olvidaste tu contraseña?
          </button>

          {onGoRegister ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoRegister}
            >
              <UserPlus size={17} aria-hidden="true" />
              Crear cuenta
            </button>
          ) : (
            <Link to={registerPath} className="acc-text-link">
              <UserPlus size={17} aria-hidden="true" />
              Crear cuenta
            </Link>
          )}

          {onGoWelcome ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoWelcome}
            >
              <ArrowLeft size={17} aria-hidden="true" />
              Volver a bienvenida
            </button>
          ) : (
            <Link to={welcomePath} className="acc-text-link">
              <ArrowLeft size={17} aria-hidden="true" />
              Volver a bienvenida
            </Link>
          )}
        </nav>
      </Card>

      {/* Panel secundario apartado del flujo principal */}
      <details className="acc-demo-drawer">
        <summary>
          <span>
            Cuentas de prueba para demostración ({MOCK_ACC_USERS.length})
          </span>
          <ChevronDown size={18} aria-hidden="true" />
        </summary>

        <div className="acc-demo-drawer-body">
          <p>
            Herramienta de QA visual. Selecciona un perfil ficticio para
            autocompletar el formulario. Clave de prueba:{' '}
            <code>{DEMO_PASSWORD_NOTE}</code>
          </p>

          <div className="acc-demo-list">
            {MOCK_ACC_USERS.map((user) => {
              const badge = STATUS_BADGE_MAP[user.status];
              return (
                <button
                  key={user.id}
                  type="button"
                  className="acc-demo-user"
                  onClick={() => fillDemoUser(user)}
                >
                  <span className="acc-demo-user-info">
                    <strong>{user.fullName}</strong>
                    <small className="muted">
                      {isCedula ? `Cédula: ${user.cedula}` : user.email}
                    </small>
                  </span>
                  <Status tone={badge.tone}>{badge.label}</Status>
                </button>
              );
            })}
          </div>

          <p className="acc-demo-note">
            Datos exclusivamente ficticios. No se envían credenciales reales.
          </p>
        </div>
      </details>
    </section>
  );
}
