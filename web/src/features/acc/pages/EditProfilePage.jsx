import { useState } from 'react';
import { Link } from 'react-router';
import { Edit3, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import { MOCK_ACC_USERS, submitMockProfileUpdate, maskCedula } from '../data/mockAcc.js';
import '../styles/acc.css';

export default function EditProfilePage({
  currentUser = MOCK_ACC_USERS[0],
  profilePath = '/dev/acc?vista=perfil',
  onGoProfile,
}) {
  const [user, setUser] = useState(currentUser);
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone || '0991234567');
  const [email, setEmail] = useState(user.email);
  const [sector, setSector] = useState(user.sector);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setSuccessMsg('');
    const result = submitMockProfileUpdate(user, { fullName, phone, email, sector });
    if (!result.ok) {
      setErrors(result.errors || {});
      setFormError(result.message);
      return;
    }
    setErrors({});
    setFormError('');
    setUser(result.user);
    setSuccessMsg(result.message);
  }

  return (
    <section className="acc-login-shell" aria-labelledby="acc-edit-profile-title">
      <Card>
        <header className="acc-auth-header">
          <span className="text-sm font-bold text-primary">ACC 13 · Editar perfil</span>
          <h1 id="acc-edit-profile-title">Actualiza tu información</h1>
          <p>Modifica tus datos de contacto y referencia domiciliaria en Barrio Seguro.</p>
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
          <Field
            label="Cédula de identidad (Solo lectura)"
            type="text"
            value={maskCedula(user.cedula)}
            disabled
            hint="La cédula está verificada y no se puede modificar directamente."
          />

          <Field
            label="Nombre completo"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={errors.fullName}
            required
          />

          <Field
            label="Teléfono de contacto"
            type="text"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            error={errors.phone}
            hint="Ej. 0991234567 o +593991234567"
            required
          />

          <Field
            label="Correo electrónico"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            hint="Correo opcional vinculado a notificaciones."
          />

          <Field
            label="Sector / Dirección"
            type="text"
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            error={errors.sector}
            required
          />

          <div className="acc-form-actions">
            <Button type="submit" variant="primary">
              <Edit3 size={18} aria-hidden="true" /> Guardar cambios
            </Button>
          </div>
        </form>

        <nav className="acc-form-links" aria-label="Opciones de perfil">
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
    </section>
  );
}
