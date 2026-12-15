import { useId, useState } from 'react';
import { Link } from 'react-router';
import {
  Briefcase,
  ArrowLeft,
  AlertCircle,
  ChevronDown,
  Info,
  CheckCircle2,
  UserPlus,
} from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import AccountStatus from '../components/AccountStatus.jsx';
import {
  ACCOUNT_STATUS,
  COLLABORATION_TYPES,
  CONSENT_VERSION,
  MOCK_COLLABORATOR_DEMOS,
  maskCedula,
  sanitizeCedulaInput,
  validateCollaboratorRegisterFields,
} from '../data/mockAcc.js';
import '../styles/acc.css';

const INITIAL_COLLABORATOR_FORM = {
  firstName: '',
  lastName: '',
  cedula: '',
  email: '',
  phone: '',
  organization: '',
  collaborationType: '',
  justification: '',
  consentAccepted: false,
};

/**
 * Pantalla ACC 32 · Registro de colaborador externo.
 * Simulación visual para fase 1 (sin endpoint en backend V2).
 */
export default function CollaboratorRegisterPage({
  registerPath = '/dev/acc?vista=registro',
  loginPath = '/dev/acc?vista=iniciar-sesion',
  welcomePath = '/dev/acc?vista=bienvenida',
  onGoRegister,
  onGoLogin,
  onGoWelcome,
}) {
  const [form, setForm] = useState(INITIAL_COLLABORATOR_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [submittedCollaborator, setSubmittedCollaborator] = useState(null);

  const typeSelectId = useId();
  const justificationId = useId();
  const consentId = useId();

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

    const validationErrors = validateCollaboratorRegisterFields(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setFormError('Revisa los campos marcados antes de enviar la solicitud.');
      return;
    }

    const typeMeta = COLLABORATION_TYPES.find(
      (item) => item.value === form.collaborationType
    );

    setErrors({});
    setFormError('');
    setSubmittedCollaborator({
      fullName: `${form.firstName.trim()} ${form.lastName.trim()}`,
      maskedCedula: maskCedula(form.cedula),
      reason: `Solicitud de colaboración externa (${typeMeta?.label || 'Apoyo'} · ${form.organization.trim()}, consentimiento ${CONSENT_VERSION}) en revisión administrativa.`,
    });
  }

  function fillDemo(demo) {
    setForm({ ...demo.values });
    setErrors({});
    setFormError('');
    setInfoNotice(
      `Perfil ficticio cargado (${demo.label}). Pulsa «Enviar solicitud» para probar.`
    );
  }

  function resetForm() {
    setSubmittedCollaborator(null);
    setForm(INITIAL_COLLABORATOR_FORM);
    setErrors({});
    setFormError('');
    setInfoNotice('');
  }

  if (submittedCollaborator) {
    return (
      <section aria-label="Solicitud de colaborador enviada">
        <div
          className="acc-alert acc-alert--success acc-status-card"
          style={{ marginBottom: 'var(--space-4)' }}
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 size={20} aria-hidden="true" />
          <p>
            Solicitud de colaborador registrada en simulación (identidad{' '}
            {submittedCollaborator.maskedCedula}).
          </p>
        </div>

        <AccountStatus
          status={ACCOUNT_STATUS.PENDIENTE}
          user={submittedCollaborator}
          onBackToLogin={onGoLogin}
          onBackToWelcome={onGoWelcome}
        />

        <div
          className="acc-status-card"
          style={{ marginTop: 'var(--space-3)', textAlign: 'center' }}
        >
          <button type="button" className="acc-text-link" onClick={resetForm}>
            Registrar otro colaborador ficticio
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      className="acc-form-shell"
      aria-labelledby="acc-collaborator-title"
    >
      <Card>
        <header className="acc-auth-header">
          <span className="eyebrow">ACC 32 · Colaborador externo</span>
          <h1 id="acc-collaborator-title">Registro de colaborador externo</h1>
          <p>
            Solicita acceso institucional o técnico para apoyar en coordinación
            comunitaria dentro de Barrio Seguro.
          </p>
        </header>

        <div className="acc-alert acc-alert--info" role="note">
          <Info size={20} aria-hidden="true" />
          <p>
            Acceso sujeto a aprobación administrativa y habilitación de
            integración en fase 2. En esta etapa solo se simula la solicitud.
          </p>
        </div>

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
          <div className="acc-form-row">
            <Field
              label="Nombres"
              type="text"
              autoComplete="given-name"
              placeholder="Patricio"
              value={form.firstName}
              onChange={(e) => updateField('firstName', e.target.value)}
              error={errors.firstName}
              required
            />

            <Field
              label="Apellidos"
              type="text"
              autoComplete="family-name"
              placeholder="Salazar"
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
              placeholder="1108889900"
              hint="Se verifica únicamente para acreditar identidad institucional."
              value={form.cedula}
              onChange={(e) => updateField('cedula', e.target.value)}
              error={errors.cedula}
              required
            />

            <Field
              label="Teléfono de contacto"
              type="tel"
              autoComplete="tel"
              placeholder="0984561230"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              error={errors.phone}
              required
            />
          </div>

          <Field
            label="Correo electrónico institucional"
            type="email"
            autoComplete="email"
            placeholder="patricio.salazar@institucion.invalid"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            error={errors.email}
            required
          />

          <Field
            label="Institución o entidad"
            type="text"
            placeholder="UPC Jipiro · Policía Comunitaria"
            value={form.organization}
            onChange={(e) => updateField('organization', e.target.value)}
            error={errors.organization}
            required
          />

          <div className="field">
            <label htmlFor={typeSelectId}>Tipo de colaboración *</label>
            <select
              id={typeSelectId}
              className="acc-field-select"
              value={form.collaborationType}
              aria-invalid={errors.collaborationType ? true : undefined}
              aria-describedby={
                errors.collaborationType ? `${typeSelectId}-error` : undefined
              }
              onChange={(e) => updateField('collaborationType', e.target.value)}
              required
            >
              <option value="">Selecciona una opción</option>
              {COLLABORATION_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.collaborationType && (
              <small
                className="error-text"
                id={`${typeSelectId}-error`}
                role="alert"
              >
                {errors.collaborationType}
              </small>
            )}
          </div>

          <div className="field">
            <label htmlFor={justificationId}>
              Motivo o respaldo de vinculación *
            </label>
            <textarea
              id={justificationId}
              className="acc-field-textarea"
              placeholder="Describe brevemente tu labor o coordinación con el barrio."
              value={form.justification}
              aria-invalid={errors.justification ? true : undefined}
              aria-describedby={
                errors.justification ? `${justificationId}-error` : undefined
              }
              onChange={(e) => updateField('justification', e.target.value)}
              required
            />
            {errors.justification && (
              <small
                className="error-text"
                id={`${justificationId}-error`}
                role="alert"
              >
                {errors.justification}
              </small>
            )}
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
                Acepto el uso confidencial de mis datos institucionales para la
                revisión de acceso en Barrio Seguro (versión {CONSENT_VERSION}
                ). *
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
              <Briefcase size={20} aria-hidden="true" />
              Enviar solicitud de colaborador
            </Button>
          </div>
        </form>

        <nav className="acc-form-links" aria-label="Opciones de colaborador">
          {onGoRegister ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoRegister}
            >
              <UserPlus size={17} aria-hidden="true" />
              Soy morador del barrio
            </button>
          ) : (
            <Link to={registerPath} className="acc-text-link">
              <UserPlus size={17} aria-hidden="true" />
              Soy morador del barrio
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
            Perfiles de prueba para demostración (
            {MOCK_COLLABORATOR_DEMOS.length})
          </span>
          <ChevronDown size={18} aria-hidden="true" />
        </summary>

        <div className="acc-demo-drawer-body">
          <p>
            Herramienta de QA visual. Carga un perfil ficticio de colaborador
            externo.
          </p>

          <div className="acc-demo-list">
            {MOCK_COLLABORATOR_DEMOS.map((demo) => (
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
            Datos exclusivamente ficticios. No se envía información real.
          </p>
        </div>
      </details>
    </section>
  );
}
