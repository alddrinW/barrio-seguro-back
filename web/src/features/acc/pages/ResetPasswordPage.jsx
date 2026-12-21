import { useState } from 'react';
import { Link } from 'react-router';
import {
  KeyRound,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Clock,
  ChevronDown,
  Info,
} from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { Field } from '../../../shared/components/Field.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import PasswordField from '../components/PasswordField.jsx';
import {
  DEMO_EXPIRED_RECOVERY_TOKEN,
  DEMO_RECOVERY_TOKEN,
  RECOVERY_LINK_STATES,
  submitMockPasswordReset,
} from '../data/mockAcc.js';
import '../styles/acc.css';

/**
 * Pantalla ACC 10 · Nueva contraseña.
 * Valida la regla de seguridad, coincidencia y estado de enlace EST_02.
 */
export default function ResetPasswordPage({
  initialCode = DEMO_RECOVERY_TOKEN,
  loginPath = '/dev/acc?vista=iniciar-sesion',
  forgotPath = '/dev/acc?vista=recuperar',
  onGoLogin,
  onGoForgot,
}) {
  const [recoveryCode, setRecoveryCode] = useState(initialCode);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [expiredState, setExpiredState] = useState(null);
  const [resetSuccess, setResetSuccess] = useState('');

  function handleCodeChange(event) {
    setRecoveryCode(event.target.value);
    if (errors.recoveryCode) {
      setErrors((prev) => ({ ...prev, recoveryCode: undefined }));
    }
    if (formError) {
      setFormError('');
    }
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value);
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: undefined }));
    }
    if (formError) {
      setFormError('');
    }
  }

  function handleConfirmChange(event) {
    setConfirmPassword(event.target.value);
    if (errors.confirmPassword) {
      setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
    }
    if (formError) {
      setFormError('');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    setInfoNotice('');

    const result = submitMockPasswordReset({
      recoveryCode,
      password,
      confirmPassword,
    });

    if (!result.ok) {
      if (result.statusCode === 'EST_02') {
        setErrors({});
        setFormError('');
        setExpiredState(result);
        return;
      }
      setErrors(result.errors || {});
      setFormError(result.message);
      return;
    }

    setErrors({});
    setFormError('');
    setResetSuccess(result.message);
  }

  function simulateExpiredScenario() {
    setErrors({});
    setFormError('');
    setInfoNotice('');
    setResetSuccess('');
    setExpiredState(
      submitMockPasswordReset({
        recoveryCode: DEMO_EXPIRED_RECOVERY_TOKEN,
        password,
        confirmPassword,
        linkState: RECOVERY_LINK_STATES.EXPIRED,
      })
    );
  }

  function restoreValidCode() {
    setExpiredState(null);
    setResetSuccess('');
    setRecoveryCode(DEMO_RECOVERY_TOKEN);
    setErrors({});
    setFormError('');
    setInfoNotice(`Código válido restaurado (${DEMO_RECOVERY_TOKEN}).`);
  }

  function resetAll() {
    setExpiredState(null);
    setResetSuccess('');
    setRecoveryCode(DEMO_RECOVERY_TOKEN);
    setPassword('');
    setConfirmPassword('');
    setErrors({});
    setFormError('');
    setInfoNotice('');
  }

  if (expiredState) {
    return (
      <section aria-labelledby="acc-reset-expired-title">
        <Card className="acc-status-card">
          <div className="acc-status-header">
            <span
              className="acc-status-icon acc-status-icon--danger"
              aria-hidden="true"
            >
              <Clock size={26} />
            </span>

            <div className="acc-status-heading">
              <div>
                <Status tone="danger">EST_02 · Enlace no disponible</Status>
              </div>
              <span className="text-sm font-bold text-primary">
                ACC 10 · Nueva contraseña
              </span>
              <h2 id="acc-reset-expired-title">Enlace expirado o inválido</h2>
            </div>
          </div>

          <p>{expiredState.message}</p>

          <div className="acc-status-actions">
            {onGoForgot ? (
              <Button variant="primary" onClick={onGoForgot}>
                Solicitar nuevo enlace
              </Button>
            ) : (
              <Link to={forgotPath} className={buttonStyles('primary')}>
                Solicitar nuevo enlace
              </Link>
            )}

            <Button variant="secondary" onClick={restoreValidCode}>
              Volver al formulario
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

  if (resetSuccess) {
    return (
      <section aria-labelledby="acc-reset-success-title">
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
                <Status tone="success">Contraseña actualizada (simulación)</Status>
              </div>
              <span className="text-sm font-bold text-primary">
                ACC 10 · Nueva contraseña
              </span>
              <h2 id="acc-reset-success-title">Clave restablecida</h2>
            </div>
          </div>

          <p>{resetSuccess}</p>

          <div className="acc-status-actions">
            {onGoLogin ? (
              <Button variant="primary" onClick={onGoLogin}>
                Ir a Iniciar sesión
              </Button>
            ) : (
              <Link to={loginPath} className={buttonStyles('primary')}>
                Ir a Iniciar sesión
              </Link>
            )}

            <Button variant="secondary" onClick={resetAll}>
              Probar otro escenario
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section className="acc-login-shell" aria-labelledby="acc-reset-title">
      <Card>
        <header className="acc-auth-header">
          <span className="text-sm font-bold text-primary">
            ACC 10 · Nueva contraseña
          </span>
          <h1 id="acc-reset-title">Define tu nueva contraseña</h1>
          <p>
            Ingresa el código recibido y establece una contraseña segura para
            volver a acceder.
          </p>
        </header>

        {formError && (
          <div className="acc-alert acc-alert--error" role="alert">
            <AlertCircle size={20} aria-hidden="true" />
            <p>{formError}</p>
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
            label="Código de recuperación"
            type="text"
            placeholder={DEMO_RECOVERY_TOKEN}
            hint={`Código válido de demostración: ${DEMO_RECOVERY_TOKEN} · Expirado: ${DEMO_EXPIRED_RECOVERY_TOKEN}`}
            value={recoveryCode}
            onChange={handleCodeChange}
            error={errors.recoveryCode}
            required
          />

          <PasswordField
            label="Nueva contraseña"
            autoComplete="new-password"
            placeholder="Mínimo 8 caracteres"
            hint="8 a 128 caracteres, al menos una mayúscula y un número."
            value={password}
            onChange={handlePasswordChange}
            error={errors.password}
            required
          />

          <PasswordField
            label="Confirmar nueva contraseña"
            autoComplete="new-password"
            placeholder="Repite tu nueva contraseña"
            value={confirmPassword}
            onChange={handleConfirmChange}
            error={errors.confirmPassword}
            required
          />

          <div className="acc-form-actions">
            <Button type="submit" variant="primary">
              <KeyRound size={20} aria-hidden="true" />
              Guardar nueva contraseña
            </Button>
          </div>
        </form>

        <nav className="acc-form-links" aria-label="Opciones de nueva contraseña">
          {onGoForgot ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoForgot}
            >
              <ArrowLeft size={17} aria-hidden="true" />
              Solicitar nuevo código
            </button>
          ) : (
            <Link to={forgotPath} className="acc-text-link">
              <ArrowLeft size={17} aria-hidden="true" />
              Solicitar nuevo código
            </Link>
          )}

          {onGoLogin ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoLogin}
            >
              Volver a iniciar sesión
            </button>
          ) : (
            <Link to={loginPath} className="acc-text-link">
              Volver a iniciar sesión
            </Link>
          )}
        </nav>
      </Card>

      <details className="acc-demo-drawer">
        <summary>
          <span>Escenarios de prueba para recuperación (2)</span>
          <ChevronDown size={18} aria-hidden="true" />
        </summary>

        <div className="acc-demo-drawer-body">
          <p>
            Herramienta de QA visual. Comprueba el estado normal o la vista de
            enlace expirado (`EST_02`).
          </p>

          <div className="acc-demo-list">
            <button
              type="button"
              className="acc-demo-user"
              onClick={restoreValidCode}
            >
              <span className="acc-demo-user-info">
                <strong>Usar código válido</strong>
                <small className="text-muted">{DEMO_RECOVERY_TOKEN}</small>
              </span>
              <Status tone="success">Válido</Status>
            </button>

            <button
              type="button"
              className="acc-demo-user"
              onClick={simulateExpiredScenario}
            >
              <span className="acc-demo-user-info">
                <strong>Simular enlace expirado (EST_02)</strong>
                <small className="text-muted">
                  {DEMO_EXPIRED_RECOVERY_TOKEN}
                </small>
              </span>
              <Status tone="danger">Expirado</Status>
            </button>
          </div>
        </div>
      </details>
    </section>
  );
}
