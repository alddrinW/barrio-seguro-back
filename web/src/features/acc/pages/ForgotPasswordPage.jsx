import { useState } from 'react';
import { Link } from 'react-router';
import {
  Mail,
  IdCard,
  KeyRound,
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
import {
  ACCESS_METHODS,
  MOCK_ACC_USERS,
  maskCedula,
  submitMockRecoveryRequest,
} from '../data/mockAcc.js';
import '../styles/acc.css';

/**
 * Pantalla ACC 08 · Recuperar contraseña.
 * Permite solicitar recuperación por correo o cédula estricta (simulación local).
 */
export default function ForgotPasswordPage({
  loginPath = '/dev/acc?vista=iniciar-sesion',
  resetPath = '/dev/acc?vista=nueva-contrasena',
  onGoLogin,
  onGoReset,
}) {
  const [accessMethod, setAccessMethod] = useState(ACCESS_METHODS.EMAIL);
  const [identifier, setIdentifier] = useState('');
  const [errors, setErrors] = useState({});
  const [requestError, setRequestError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [sentResult, setSentResult] = useState(null);

  const isCedula = accessMethod === ACCESS_METHODS.CEDULA;

  function switchMethod(nextMethod) {
    if (nextMethod === accessMethod) {
      return;
    }
    setAccessMethod(nextMethod);
    setIdentifier('');
    setErrors({});
    setRequestError('');
    setInfoNotice('');
  }

  function handleIdentifierChange(event) {
    setIdentifier(event.target.value);
    if (errors.identifier) {
      setErrors({});
    }
    if (requestError) {
      setRequestError('');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    setInfoNotice('');

    const result = submitMockRecoveryRequest({ accessMethod, identifier });
    if (!result.ok) {
      setErrors(result.errors || {});
      setRequestError(result.message);
      return;
    }

    setErrors({});
    setRequestError('');
    setSentResult(result);
  }

  function fillDemoUser(user) {
    setIdentifier(isCedula ? user.cedula : user.email);
    setErrors({});
    setRequestError('');
    setInfoNotice(
      `Dato ficticio cargado para ${user.fullName}. Pulsa «Solicitar recuperación» para continuar.`
    );
  }

  function resetView() {
    setSentResult(null);
    setErrors({});
    setRequestError('');
    setInfoNotice('');
  }

  if (sentResult) {
    return (
      <section aria-labelledby="acc-forgot-sent-title">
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
                <Status tone="success">Solicitud enviada (simulación)</Status>
              </div>
              <span className="text-sm font-bold text-primary">
                ACC 08 · Recuperar contraseña
              </span>
              <h2 id="acc-forgot-sent-title">Revisa tu código de recuperación</h2>
            </div>
          </div>

          <p>
            Si el dato coincide con una cuenta registrada, enviamos las
            instrucciones de restablecimiento (simulación sin correo real).
          </p>

          <div className="acc-status-summary">
            <p>
              <strong>Cuenta de prueba:</strong> {sentResult.user.fullName} (
              {sentResult.user.maskedTarget})
            </p>
            <p className="text-muted">
              <strong>Código simulado:</strong>{' '}
              <code>{sentResult.simulatedCode}</code> · Vigencia:{' '}
              {sentResult.expiresInMinutes} min
            </p>
          </div>

          <div className="acc-status-actions">
            {onGoReset ? (
              <Button
                variant="primary"
                onClick={() => onGoReset(sentResult.simulatedCode)}
              >
                Continuar a Nueva contraseña
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
            ) : (
              <Link to={resetPath} className={buttonStyles('primary')}>
                Continuar a Nueva contraseña
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            )}

            <Button variant="secondary" onClick={resetView}>
              Probar otro dato
            </Button>
          </div>

          <div className="acc-form-links">
            {onGoLogin ? (
              <button
                type="button"
                className="acc-text-link"
                onClick={onGoLogin}
              >
                <ArrowLeft size={17} aria-hidden="true" />
                Volver a iniciar sesión
              </button>
            ) : (
              <Link to={loginPath} className="acc-text-link">
                <ArrowLeft size={17} aria-hidden="true" />
                Volver a iniciar sesión
              </Link>
            )}
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section className="acc-login-shell" aria-labelledby="acc-forgot-title">
      <Card>
        <header className="acc-auth-header">
          <span className="text-sm font-bold text-primary">
            ACC 08 · Recuperar contraseña
          </span>
          <h1 id="acc-forgot-title">Recuperar contraseña</h1>
          <p>
            Ingresa tu correo electrónico o tu número de cédula para generar un
            código de restablecimiento simulado.
          </p>
        </header>

        <div
          className="acc-method-switch"
          role="group"
          aria-label="Método de recuperación"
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

        {requestError && (
          <div className="acc-alert acc-alert--error" role="alert">
            <AlertCircle size={20} aria-hidden="true" />
            <p>{requestError}</p>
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
              isCedula
                ? 'Ingresa los 10 dígitos de tu cédula sin letras.'
                : 'Ingresa el correo vinculado a tu cuenta.'
            }
            value={identifier}
            onChange={handleIdentifierChange}
            error={errors.identifier}
            required
          />

          <div className="acc-form-actions">
            <Button type="submit" variant="primary">
              <KeyRound size={20} aria-hidden="true" />
              Solicitar recuperación
            </Button>
          </div>
        </form>

        <nav className="acc-form-links" aria-label="Opciones de recuperación">
          {onGoReset ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={() => onGoReset()}
            >
              Ya tengo un código
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          ) : (
            <Link to={resetPath} className="acc-text-link">
              Ya tengo un código
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          )}

          {onGoLogin ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoLogin}
            >
              <ArrowLeft size={17} aria-hidden="true" />
              Volver a iniciar sesión
            </button>
          ) : (
            <Link to={loginPath} className="acc-text-link">
              <ArrowLeft size={17} aria-hidden="true" />
              Volver a iniciar sesión
            </Link>
          )}
        </nav>
      </Card>

      <details className="acc-demo-drawer">
        <summary>
          <span>
            Cuentas ficticias para probar recuperación ({MOCK_ACC_USERS.length})
          </span>
          <ChevronDown size={18} aria-hidden="true" />
        </summary>

        <div className="acc-demo-drawer-body">
          <p>
            Herramienta de QA visual. Selecciona un perfil para cargar su
            identificador en el formulario.
          </p>

          <div className="acc-demo-list">
            {MOCK_ACC_USERS.map((user) => (
              <button
                key={user.id}
                type="button"
                className="acc-demo-user"
                onClick={() => fillDemoUser(user)}
              >
                <span className="acc-demo-user-info">
                  <strong>{user.fullName}</strong>
                  <small className="text-muted">
                    {isCedula
                      ? `Cédula: ${maskCedula(user.cedula)}`
                      : user.email}
                  </small>
                </span>
                <Status tone="neutral">Cargar</Status>
              </button>
            ))}
          </div>

          <p className="acc-demo-note">
            Datos exclusivamente ficticios. No se envían correos reales.
          </p>
        </div>
      </details>
    </section>
  );
}
