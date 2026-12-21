import { useState } from 'react';
import { Link } from 'react-router';
import {
  User,
  Edit3,
  KeyRound,
  LogOut,
  Mail,
  Phone,
  MapPin,
  IdCard,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { Status } from '../../../shared/components/Feedback.jsx';
import { MOCK_ACC_USERS, maskCedula } from '../data/mockAcc.js';
import '../styles/acc.css';

export default function ProfilePage({
  currentUser = MOCK_ACC_USERS[0],
  editPath = '/dev/acc?vista=editar-perfil',
  passwordPath = '/dev/acc?vista=cambiar-contrasena',
  loginPath = '/dev/acc?vista=iniciar-sesion',
  onGoEdit,
  onGoPassword,
  onGoLogin,
  onSelectUser,
}) {
  const [activeUser, setActiveUser] = useState(currentUser);
  const [successNotice, setSuccessNotice] = useState('');

  function handleSelectDemoUser(user) {
    setActiveUser(user);
    if (onSelectUser) onSelectUser(user);
    setSuccessNotice(`Perfil cambiado a: ${user.fullName}`);
  }

  return (
    <section className="acc-login-shell" aria-labelledby="acc-profile-title">
      <Card>
        <header className="acc-auth-header">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-primary">ACC 12 · Perfil y cuenta</span>
            <Status tone="success">{activeUser.roleLabel}</Status>
          </div>
          <h1 id="acc-profile-title">Hola, {activeUser.fullName}</h1>
          <p>Revisa la información de tu cuenta y gestiona tu acceso comunitario.</p>
        </header>

        {successNotice && (
          <div className="acc-alert acc-alert--success" role="status" aria-live="polite">
            <CheckCircle2 size={20} aria-hidden="true" />
            <p>{successNotice}</p>
          </div>
        )}

        <div className="acc-status-summary space-y-3 my-4">
          <div className="flex items-center gap-3">
            <User size={20} className="text-primary shrink-0" aria-hidden="true" />
            <div><span className="text-xs text-muted block">Nombre</span><strong>{activeUser.fullName}</strong></div>
          </div>
          <div className="flex items-center gap-3">
            <IdCard size={20} className="text-primary shrink-0" aria-hidden="true" />
            <div><span className="text-xs text-muted block">Cédula</span><code>{maskCedula(activeUser.cedula)}</code></div>
          </div>
          <div className="flex items-center gap-3">
            <Mail size={20} className="text-primary shrink-0" aria-hidden="true" />
            <div><span className="text-xs text-muted block">Correo</span><span>{activeUser.email}</span></div>
          </div>
          <div className="flex items-center gap-3">
            <Phone size={20} className="text-primary shrink-0" aria-hidden="true" />
            <div><span className="text-xs text-muted block">Teléfono</span><span>{activeUser.phone || '0991234567'}</span></div>
          </div>
          <div className="flex items-center gap-3">
            <MapPin size={20} className="text-primary shrink-0" aria-hidden="true" />
            <div><span className="text-xs text-muted block">Sector</span><span>{activeUser.sector}</span></div>
          </div>
        </div>

        <div className="acc-status-actions grid grid-cols-1 gap-3 my-6">
          {onGoEdit ? (
            <Button variant="primary" onClick={onGoEdit}><Edit3 size={18} aria-hidden="true" /> Editar perfil</Button>
          ) : (
            <Link to={editPath} className={buttonStyles('primary')}><Edit3 size={18} aria-hidden="true" /> Editar perfil</Link>
          )}
          {onGoPassword ? (
            <Button variant="secondary" onClick={onGoPassword}><KeyRound size={18} aria-hidden="true" /> Cambiar contraseña</Button>
          ) : (
            <Link to={passwordPath} className={buttonStyles('secondary')}><KeyRound size={18} aria-hidden="true" /> Cambiar contraseña</Link>
          )}
          {onGoLogin ? (
            <Button variant="outline" onClick={onGoLogin}><LogOut size={18} aria-hidden="true" /> Cerrar sesión</Button>
          ) : (
            <Link to={loginPath} className={buttonStyles('outline')}><LogOut size={18} aria-hidden="true" /> Cerrar sesión</Link>
          )}
        </div>
      </Card>

      <details className="acc-demo-drawer">
        <summary><span>Seleccionar perfil ({MOCK_ACC_USERS.length})</span><ChevronDown size={18} aria-hidden="true" /></summary>
        <div className="acc-demo-drawer-body">
          <p>Herramienta QA. Cambia el perfil activo en ACC 12.</p>
          <div className="acc-demo-list">
            {MOCK_ACC_USERS.map((user) => (
              <button key={user.id} type="button" className="acc-demo-user" onClick={() => handleSelectDemoUser(user)}>
                <span className="acc-demo-user-info">
                  <strong>{user.fullName}</strong>
                  <small className="text-muted">{user.roleLabel}</small>
                </span>
                <Status tone={user.id === activeUser.id ? 'success' : 'neutral'}>
                  {user.id === activeUser.id ? 'Activo' : 'Elegir'}
                </Status>
              </button>
            ))}
          </div>
        </div>
      </details>
    </section>
  );
}
