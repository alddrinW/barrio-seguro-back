import { useId, useState } from 'react';
import { Link } from 'react-router';
import {
  UserPlus,
  ArrowLeft,
  AlertCircle,
  ChevronDown,
  Info,
  ShieldCheck,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import PasswordField from '../components/PasswordField.jsx';
import AccountStatus from '../components/AccountStatus.jsx';
import {
  ACCOUNT_STATUS,
  CONSENT_VERSION,
  MOCK_REGISTER_DEMOS,
  maskCedula,
  sanitizeCedulaInput,
  validateMockInvitation,
  validateResidentRegisterFields,
} from '../data/mockAcc.js';
import '../styles/acc.css';

function createInitialForm(initialInvite) {
  return {
    inviteCode: initialInvite?.code || '',
    firstName: '',
    lastName: '',
    cedula: '',
    email: '',
    phone: '',
    address: '',
    familyUnitCode: '',
    password: '',
    confirmPassword: '',
    consentAccepted: false,
  };
}

/**
 * Pantalla ACC 04 · Crear cuenta (registro de morador con validación de
 * datos personales, contraseña segura, invitación opcional y consentimiento).
 */
export default function RegisterPage({
  initialInvite = null,
  loginPath = '/dev/acc?vista=iniciar-sesion',
  welcomePath = '/dev/acc?vista=bienvenida',
  validationPath = '/dev/acc?vista=validar-morador',
  collaboratorPath = '/dev/acc?vista=colaborador',
  onGoLogin,
  onGoWelcome,
  onGoValidation,
  onGoCollaborator,
}) {
  const [form, setForm] = useState(() => createInitialForm(initialInvite));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [submittedRequest, setSubmittedRequest] = useState(null);
  const consentId = useId();

  const liveInviteCheck = form.inviteCode.trim()
    ? validateMockInvitation(form.inviteCode)
    : null;

  function updateField(name, value) {
    const nextValue = name === 'cedula' ? sanitizeCedulaInput(value) : value;
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (formError) {
      setFormError('');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    setInfoNotice('');

    const validationErrors = validateResidentRegisterFields(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setFormError('Revisa los campos marcados antes de enviar tu solicitud.');
      return;
    }

    const inviteResult = form.inviteCode.trim()
      ? validateMockInvitation(form.inviteCode)
      : null;

    const sectorLabel = inviteResult?.valid
      ? `${inviteResult.sector.name} · ${inviteResult.sector.city}`
      : 'Jipiro · Sector por confirmar';

    setErrors({});
    setFormError('');
    setSubmittedRequest({
      fullName: `${form.firstName.trim()} ${form.lastName.trim()}`,
      maskedCedula: maskCedula(form.cedula),
      sector: sectorLabel,
      reason: inviteResult?.valid
        ? `Registro enviado con código válido (${inviteResult.code}) y consentimiento ${CONSENT_VERSION}. Pendiente de aprobación de la directiva.`
        : `Registro enviado sin código de invitación (consentimiento ${CONSENT_VERSION}). La directiva verificará tu domicilio en el sector.`,
    });
  }

  function fillDemo(demo) {
    setForm({ ...demo.values });
    setErrors({});
    setFormError('');
    setInfoNotice(
      `Datos ficticios cargados (${demo.label}). Revisa los campos y pulsa «Enviar solicitud».`
    );
  }

  function resetForm() {
    setSubmittedRequest(null);
    setForm(createInitialForm(initialInvite));
    setErrors({});
    setFormError('');
    setInfoNotice('');
  }

  if (submittedRequest) {
    return (
      <section aria-label="Registro enviado en revisión">
        <div
          className="acc-alert acc-alert--success acc-status-card"
          style={{ marginBottom: 'var(--space-4)' }}
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 size={20} aria-hidden="true" />
          <p>
            Solicitud registrada en modo simulación (identidad{' '}
            {submittedRequest.maskedCedula}).
          </p>
        </div>

        <AccountStatus
          status={ACCOUNT_STATUS.PENDIENTE}
          user={submittedRequest}
          onBackToLogin={onGoLogin}
          onBackToWelcome={onGoWelcome}
        />

        <div
          className="acc-status-card"
          style={{ marginTop: 'var(--space-3)', textAlign: 'center' }}
        >
          <button type="button" className="acc-text-link" onClick={resetForm}>
            Probar otro registro ficticio
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="acc-form-shell" aria-labelledby="acc-register-title">
      <Card>
        <header className="acc-auth-header">
          <span className="eyebrow">ACC 04 · Crear cuenta</span>
          <h1 id="acc-register-title">Crear cuenta de morador</h1>
          <p>
            Completa tus datos de residencia para solicitar acceso a Barrio
            Seguro. Tu cuenta quedará pendiente de validación vecinal.
          </p>
        </header>

        {liveInviteCheck?.valid && (
          <div className="acc-validation-banner" role="status">
            <p>
              Código verificado para{' '}
              <strong>
                {liveInviteCheck.sector.name} ({liveInviteCheck.sector.city})
              </strong>
              .
            </p>
            <Status tone="success">Invitación válida</Status>
          </div>
        )}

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
            label="Código de invitación (opcional)"
            type="text"
            placeholder="INV-JIPIRO-2026"
            hint="Si recibiste un código de tu directiva, ingrésalo para asociar tu sector."
            value={form.inviteCode}
            onChange={(e) => updateField('inviteCode', e.target.value)}
            error={errors.inviteCode}
          />

          <div className="acc-form-row">
            <Field
              label="Nombres"
              type="text"
              autoComplete="given-name"
              placeholder="Sofía"
              value={form.firstName}
              onChange={(e) => updateField('firstName', e.target.value)}
              error={errors.firstName}
              required
            />

            <Field
              label="Apellidos"
              type="text"
              autoComplete="family-name"
              placeholder="Cordero"
              value={form.lastName}
              onChange={(e) => updateField('lastName', e.target.value)}
              error={errors.lastName}
              required
            />
          </div>

          <div className="acc-form-row">
            <Field
              label="Cédula de identidad"
              type="text"
              inputMode="numeric"
              placeholder="1103456789"
              hint="Solo la directiva validará tu identidad; nunca se muestra pública."
              value={form.cedula}
              onChange={(e) => updateField('cedula', e.target.value)}
              error={errors.cedula}
              required
            />

            <Field
              label="Teléfono de contacto"
              type="tel"
              autoComplete="tel"
              placeholder="0991234567"
              hint="Formato Ecuador (09XXXXXXXX o +593)."
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              error={errors.phone}
              required
            />
          </div>

          <Field
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            placeholder="sofia.cordero@barrioseguro.invalid"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            error={errors.email}
            required
          />

          <Field
            label="Dirección o referencia domiciliaria"
            type="text"
            autoComplete="street-address"
            placeholder="Calle París y Salvador Bustamante Celi, Casa 18"
            hint="Uso exclusivo para verificar tu pertenencia al sector; no se publica en el mapa."
            value={form.address}
            onChange={(e) => updateField('address', e.target.value)}
            error={errors.address}
            required
          />

          <Field
            label="Código o referencia de hogar (opcional)"
            type="text"
            placeholder="FAM-JIP-021"
            hint="Si te integras a un hogar ya registrado en el censo."
            value={form.familyUnitCode}
            onChange={(e) => updateField('familyUnitCode', e.target.value)}
          />

          <div className="acc-form-row">
            <PasswordField
              label="Contraseña"
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              hint="8 a 128 caracteres, una mayúscula y un número."
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              error={errors.password}
              required
            />

            <PasswordField
              label="Confirmar contraseña"
              autoComplete="new-password"
              placeholder="Repite tu contraseña"
              value={form.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
              error={errors.confirmPassword}
              required
            />
          </div>

          <div className="acc-checkbox-field">
            <label htmlFor={consentId} className="acc-checkbox-label">
              <input
                id={consentId}
                type="checkbox"
                checked={form.consentAccepted}
                aria-invalid={errors.consentAccepted ? true : undefined}
                aria-describedby={
                  errors.consentAccepted ? `${consentId}-error` : undefined
                }
                onChange={(e) =>
                  updateField('consentAccepted', e.target.checked)
                }
              />
              <span>
                Acepto el tratamiento de mis datos personales para la
                validación vecinal y el acceso comunitario en Barrio Seguro
                (versión {CONSENT_VERSION}). *
              </span>
            </label>
            {errors.consentAccepted && (
              <small
                className="error-text"
                id={`${consentId}-error`}
                role="alert"
              >
                {errors.consentAccepted}
              </small>
            )}
          </div>

          <div className="acc-form-actions">
            <Button type="submit" variant="primary">
              <UserPlus size={20} aria-hidden="true" />
              Enviar solicitud de registro
            </Button>
          </div>
        </form>

        <nav className="acc-form-links" aria-label="Opciones de registro">
          {onGoValidation ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoValidation}
            >
              <ShieldCheck size={17} aria-hidden="true" />
              Validar código o estado
            </button>
          ) : (
            <Link to={validationPath} className="acc-text-link">
              <ShieldCheck size={17} aria-hidden="true" />
              Validar código o estado
            </Link>
          )}

          {onGoCollaborator ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoCollaborator}
            >
              <Briefcase size={17} aria-hidden="true" />
              Soy colaborador externo
            </button>
          ) : (
            <Link to={collaboratorPath} className="acc-text-link">
              <Briefcase size={17} aria-hidden="true" />
              Soy colaborador externo
            </Link>
          )}

          {onGoLogin ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoLogin}
            >
              <ArrowLeft size={17} aria-hidden="true" />
              Ya tengo cuenta
            </button>
          ) : (
            <Link to={loginPath} className="acc-text-link">
              <ArrowLeft size={17} aria-hidden="true" />
              Ya tengo cuenta
            </Link>
          )}

          {onGoWelcome ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoWelcome}
            >
              Ir a bienvenida
            </button>
          ) : (
            <Link to={welcomePath} className="acc-text-link">
              Ir a bienvenida
            </Link>
          )}
        </nav>
      </Card>

      <details className="acc-demo-drawer">
        <summary>
          <span>
            Datos de prueba para demostración ({MOCK_REGISTER_DEMOS.length})
          </span>
          <ChevronDown size={18} aria-hidden="true" />
        </summary>

        <div className="acc-demo-drawer-body">
          <p>
            Herramienta de QA visual. Carga un ejemplo ficticio para probar el
            registro de morador.
          </p>

          <div className="acc-demo-list">
            {MOCK_REGISTER_DEMOS.map((demo) => (
              <button
                key={demo.id}
                type="button"
                className="acc-demo-user"
                onClick={() => fillDemo(demo)}
              >
                <span className="acc-demo-user-info">
                  <strong>{demo.label}</strong>
                  <small className="muted">{demo.description}</small>
                </span>
                <Status tone="neutral">Autocompletar</Status>
              </button>
            ))}
          </div>

          <p className="acc-demo-note">
            Datos exclusivamente ficticios. No se registran usuarios reales.
          </p>
        </div>
      </details>
    </section>
  );
}
