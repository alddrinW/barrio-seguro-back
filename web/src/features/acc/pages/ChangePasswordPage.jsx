import { useState } from 'react';
import { Link } from 'react-router';
import { KeyRound, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { MOCK_ACC_USERS, submitMockPasswordChange, DEMO_PASSWORD_NOTE } from '../data/mockAcc.js';
import '../styles/acc.css';

export default function ChangePasswordPage({
  currentUser = MOCK_ACC_USERS[0],
  profilePath = '/dev/acc?vista=perfil',
  onGoProfile,
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setSuccessMsg('');

    const result = submitMockPasswordChange({
      user: currentUser,
      currentPassword,
      newPassword,
      confirmPassword,
    });

    if (!result.ok) {
      setErrors(result.errors || {});
      setFormError(result.message);
      return;
    }

    setErrors({});
    setFormError('');
    setSuccessMsg(result.message);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  }

  function fillDemoCorrect() {
    setCurrentPassword(currentUser.password || DEMO_PASSWORD_NOTE);
    setNewPassword('BarrioSeguro2026!');
    setConfirmPassword('BarrioSeguro2026!');
    setErrors({});
    setFormError('');
  }

  return (
    <section className="acc-login-shell" aria-labelledby="acc-change-pass-title">
      <Card>
        <header className="acc-auth-header">
          <span className="text-sm font-bold text-primary">ACC 14 · Cambiar contraseña</span>
          <h1 id="acc-change-pass-title">Modifica tu clave de acceso</h1>
          <p>Establece una contraseña segura para proteger tu cuenta en Barrio Seguro.</p>
        </header>

        {formError && (
          <div className="acc-alert acc-alert--error" role="alert">
            <AlertCircle size={20} aria-hidden="true" />
            <p>{formError}</p>
          </div>
        )}

        {successMsg && (
          <div className="acc-alert acc-alert--success" role="status" aria-live="polite">
            <CheckCircle2 size={20} aria-hidden="true" />
            <p>{successMsg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <PasswordField
            label="Contraseña actual"
            autoComplete="current-password"
            placeholder="Ingresa tu clave actual"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            error={errors.currentPassword}
            required
          />

          <PasswordField
            label="Nueva contraseña"
            autoComplete="new-password"
            placeholder="Mínimo 8 caracteres"
            hint="8 a 128 caracteres, al menos una mayúscula y un número."
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={errors.newPassword}
            required
          />

          <PasswordField
            label="Confirmar nueva contraseña"
            autoComplete="new-password"
            placeholder="Repite tu nueva contraseña"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={errors.confirmPassword}
            required
          />

          <div className="acc-form-actions">
            <Button type="submit" variant="primary">
              <KeyRound size={18} aria-hidden="true" /> Actualizar contraseña
            </Button>
          </div>
        </form>

        <nav className="acc-form-links" aria-label="Opciones de contraseña">
          {onGoProfile ? (
            <button type="button" className="acc-text-link" onClick={onGoProfile}>
              <ArrowLeft size={17} aria-hidden="true" /> Volver al perfil
            </button>
          ) : (
            <Link to={profilePath} className="acc-text-link">
              <ArrowLeft size={17} aria-hidden="true" /> Volver al perfil
            </Link>
          )}
        </nav>
      </Card>

      <details className="acc-demo-drawer">
        <summary><span>Herramienta de QA para pruebas (1)</span></summary>
        <div className="acc-demo-drawer-body">
          <p>Autocompleta credenciales válidas de prueba para cambiar contraseña.</p>
          <div className="acc-demo-list">
            <button type="button" className="acc-demo-user" onClick={fillDemoCorrect}>
              <span className="acc-demo-user-info">
                <strong>Rellenar datos válidos de prueba</strong>
                <small className="text-muted">Clave actual + Nueva clave segura</small>
              </span>
              <Status tone="success">Rellenar</Status>
            </button>
          </div>
        </div>
      </details>
    </section>
  );
}
