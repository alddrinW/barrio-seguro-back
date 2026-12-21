import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  KeyRound,
  LogIn,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
  Edit3,
  UsersRound,
  Link2,
  Crown,
  LockKeyhole,
} from 'lucide-react';
import ModuleOverview from '../../shared/components/ModuleOverview.jsx';
import { Card } from '../../shared/components/Card.jsx';
import { buttonStyles } from '../../shared/components/buttonStyles.js';
import { modules } from '../../app/catalog.js';
import WelcomePage from './pages/WelcomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ResidentValidationPage from './pages/ResidentValidationPage.jsx';
import CollaboratorRegisterPage from './pages/CollaboratorRegisterPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import EditProfilePage from './pages/EditProfilePage.jsx';
import ChangePasswordPage from './pages/ChangePasswordPage.jsx';
import FamilyPage from './pages/FamilyPage.jsx';
import InvitationPage from './pages/InvitationPage.jsx';
import RestrictedAccessPage from './pages/RestrictedAccessPage.jsx';
import PresidencyTransferPage from './pages/PresidencyTransferPage.jsx';
import AccountStatus from './components/AccountStatus.jsx';
import {
  ACCOUNT_STATUS,
  DEMO_RECOVERY_TOKEN,
  MOCK_ACC_USERS,
} from './data/mockAcc.js';
import './styles/acc.css';

const accModule = modules.find((item) => item.code === 'ACC');

const STATUS_OPTIONS = [
  { key: ACCOUNT_STATUS.PENDIENTE, label: 'Pendiente' },
  { key: ACCOUNT_STATUS.RECHAZADO, label: 'Rechazada' },
  { key: ACCOUNT_STATUS.SUSPENDIDO, label: 'Suspendida' },
  { key: ACCOUNT_STATUS.INACTIVO, label: 'Inactiva' },
];

const PREVIEW_VIEWS = [
  'bienvenida',
  'iniciar-sesion',
  'registro',
  'validar-morador',
  'colaborador',
  'recuperar',
  'nueva-contrasena',
  'estados',
  'perfil',
  'editar-perfil',
  'cambiar-contrasena',
  'familia',
  'invitacion',
  'restringido',
  'presidencia',
];

export default function Module() {
  const [params, setParams] = useSearchParams();
  const [validatedInvite, setValidatedInvite] = useState(null);
  const [recoveryCode, setRecoveryCode] = useState(DEMO_RECOVERY_TOKEN);
  const [demoUser, setDemoUser] = useState(MOCK_ACC_USERS[0]);

  const activeView = params.get('vista');
  const activeStatus = params.get('estado') || ACCOUNT_STATUS.PENDIENTE;

  function openView(view, extra = {}) {
    setParams({ vista: view, ...extra });
  }

  function backToCatalog() {
    setParams({});
  }

  function handleContinueWithInvitation(invitation) {
    setValidatedInvite(invitation);
    openView('registro');
  }

  function handleContinueToReset(code = DEMO_RECOVERY_TOKEN) {
    setRecoveryCode(code);
    openView('nueva-contrasena');
  }

  if (PREVIEW_VIEWS.includes(activeView)) {
    const selectedDemoUser =
      MOCK_ACC_USERS.find((user) => user.status === activeStatus) ||
      MOCK_ACC_USERS.find((user) => user.status === ACCOUNT_STATUS.PENDIENTE);

    return (
      <div className="acc-module-preview">
        <div className="acc-module-bar">
          <Link to="/dev/acc" className="acc-module-back">
            <ArrowLeft size={18} aria-hidden="true" />
            Índice de ACC
          </Link>

          <nav
            className="acc-module-tabs"
            aria-label="Vistas implementadas de ACC"
          >
            <Link
              to="/dev/acc?vista=bienvenida"
              className="acc-module-tab"
              aria-current={activeView === 'bienvenida' ? 'page' : undefined}
            >
              01 · Bienvenida
            </Link>
            <Link
              to="/dev/acc?vista=iniciar-sesion"
              className="acc-module-tab"
              aria-current={
                activeView === 'iniciar-sesion' ? 'page' : undefined
              }
            >
              02 · Iniciar sesión
            </Link>
            <Link
              to="/dev/acc?vista=registro"
              className="acc-module-tab"
              aria-current={activeView === 'registro' ? 'page' : undefined}
            >
              04 · Crear cuenta
            </Link>
            <Link
              to="/dev/acc?vista=validar-morador"
              className="acc-module-tab"
              aria-current={
                activeView === 'validar-morador' ? 'page' : undefined
              }
            >
              05 · Validar morador
            </Link>
            <Link
              to="/dev/acc?vista=colaborador"
              className="acc-module-tab"
              aria-current={activeView === 'colaborador' ? 'page' : undefined}
            >
              32 · Colaborador
            </Link>
            <Link
              to="/dev/acc?vista=recuperar"
              className="acc-module-tab"
              aria-current={activeView === 'recuperar' ? 'page' : undefined}
            >
              08 · Recuperar
            </Link>
            <Link
              to="/dev/acc?vista=nueva-contrasena"
              className="acc-module-tab"
              aria-current={
                activeView === 'nueva-contrasena' ? 'page' : undefined
              }
            >
              10 · Nueva clave
            </Link>
            <Link
              to="/dev/acc?vista=perfil"
              className="acc-module-tab"
              aria-current={activeView === 'perfil' ? 'page' : undefined}
            >
              12 · Perfil
            </Link>
            <Link
              to="/dev/acc?vista=editar-perfil"
              className="acc-module-tab"
              aria-current={activeView === 'editar-perfil' ? 'page' : undefined}
            >
              13 · Editar
            </Link>
            <Link
              to="/dev/acc?vista=cambiar-contrasena"
              className="acc-module-tab"
              aria-current={
                activeView === 'cambiar-contrasena' ? 'page' : undefined
              }
            >
              14 · Clave
            </Link>
            <Link
              to="/dev/acc?vista=familia"
              className="acc-module-tab"
              aria-current={activeView === 'familia' ? 'page' : undefined}
            >
              26 · Familia
            </Link>
            <Link
              to="/dev/acc?vista=invitacion"
              className="acc-module-tab"
              aria-current={activeView === 'invitacion' ? 'page' : undefined}
            >
              27 · Invitación
            </Link>
            <Link
              to="/dev/acc?vista=restringido"
              className="acc-module-tab"
              aria-current={activeView === 'restringido' ? 'page' : undefined}
            >
              31 · Restringido
            </Link>
            <Link
              to="/dev/acc?vista=presidencia"
              className="acc-module-tab"
              aria-current={activeView === 'presidencia' ? 'page' : undefined}
            >
              33 · Presidencia
            </Link>
            <Link
              to={`/dev/acc?vista=estados&estado=${activeStatus}`}
              className="acc-module-tab"
              aria-current={activeView === 'estados' ? 'page' : undefined}
            >
              EST_01 · Estados
            </Link>
          </nav>
        </div>

        {activeView === 'bienvenida' && (
          <WelcomePage
            onGoLogin={() => openView('iniciar-sesion')}
            onGoRegister={() => openView('registro')}
            onGoValidation={() => openView('validar-morador')}
          />
        )}

        {activeView === 'iniciar-sesion' && (
          <LoginPage
            onGoWelcome={() => openView('bienvenida')}
            onGoRegister={() => openView('registro')}
            onGoRecover={() => openView('recuperar')}
          />
        )}

        {activeView === 'registro' && (
          <RegisterPage
            key={validatedInvite?.code || 'registro'}
            initialInvite={validatedInvite}
            onGoLogin={() => openView('iniciar-sesion')}
            onGoWelcome={() => openView('bienvenida')}
            onGoValidation={() => openView('validar-morador')}
            onGoCollaborator={() => openView('colaborador')}
          />
        )}

        {activeView === 'validar-morador' && (
          <ResidentValidationPage
            onContinueWithInvitation={handleContinueWithInvitation}
            onGoRegister={() => openView('registro')}
            onGoLogin={() => openView('iniciar-sesion')}
            onGoWelcome={() => openView('bienvenida')}
          />
        )}

        {activeView === 'colaborador' && (
          <CollaboratorRegisterPage
            onGoRegister={() => openView('registro')}
            onGoLogin={() => openView('iniciar-sesion')}
            onGoWelcome={() => openView('bienvenida')}
          />
        )}

        {activeView === 'recuperar' && (
          <ForgotPasswordPage
            onGoLogin={() => openView('iniciar-sesion')}
            onGoReset={handleContinueToReset}
          />
        )}

        {activeView === 'nueva-contrasena' && (
          <ResetPasswordPage
            key={recoveryCode}
            initialCode={recoveryCode}
            onGoLogin={() => openView('iniciar-sesion')}
            onGoForgot={() => openView('recuperar')}
          />
        )}

        {activeView === 'perfil' && (
          <ProfilePage
            currentUser={demoUser}
            onGoEdit={() => openView('editar-perfil')}
            onGoPassword={() => openView('cambiar-contrasena')}
            onGoLogin={() => openView('iniciar-sesion')}
            onSelectUser={setDemoUser}
          />
        )}

        {activeView === 'editar-perfil' && (
          <EditProfilePage
            currentUser={demoUser}
            onGoProfile={() => openView('perfil')}
          />
        )}

        {activeView === 'cambiar-contrasena' && (
          <ChangePasswordPage
            currentUser={demoUser}
            onGoProfile={() => openView('perfil')}
          />
        )}

        {activeView === 'familia' && <FamilyPage initialModalOpen={params.get('modal') === 'agregar'} />}

        {activeView === 'invitacion' && <InvitationPage />}

        {activeView === 'restringido' && (
          <RestrictedAccessPage onBack={backToCatalog} />
        )}

        {activeView === 'presidencia' && (
          <PresidencyTransferPage initialModalOpen={params.get('modal') === 'confirmar'} />
        )}

        {activeView === 'estados' && (
          <section aria-labelledby="acc-states-title">
            <header
              className="acc-auth-header"
              style={{ textAlign: 'center' }}
            >
              <span className="text-sm font-bold text-primary">
                ACC EST_01 · Vista previa directa
              </span>
              <h1 id="acc-states-title">Estados de cuenta</h1>
              <p>
                Selecciona un estado para revisar la respuesta visual ante
                cuentas no habilitadas.
              </p>
            </header>

            <div
              className="acc-status-selector"
              role="group"
              aria-label="Seleccionar estado de cuenta"
            >
              {STATUS_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className="acc-status-pill"
                  aria-pressed={activeStatus === option.key}
                  onClick={() => openView('estados', { estado: option.key })}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <AccountStatus
              key={selectedDemoUser.status}
              status={selectedDemoUser.status}
              user={selectedDemoUser}
              onBackToLogin={() => openView('iniciar-sesion')}
              onBackToWelcome={() => openView('bienvenida')}
            />
          </section>
        )}
      </div>
    );
  }

  return (
    <>
      <ModuleOverview module={accModule} />

      <Card className="acc-catalog-section">
        <h2>Pantallas implementadas · Entregas 1, 2, 3, 4, 5 y 6</h2>
        <p className="text-muted">
          Previsualización visual con datos ficticios de la rama{' '}
          <code>feature/web-acc-presidency</code>.
        </p>

        <div className="acc-catalog-grid">
          <article className="acc-catalog-item">
            <h3>ACC 01 · Bienvenida</h3>
            <p>
              Presentación de Barrio Seguro y accesos hacia Iniciar sesión,
              Crear cuenta o Validar morador.
            </p>
            <Link
              to="/dev/acc?vista=bienvenida"
              className={buttonStyles('primary', 'acc-catalog-action w-full')}
            >
              <Sparkles size={18} aria-hidden="true" />
              Abrir Bienvenida
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC 02 · Iniciar sesión</h3>
            <p>
              Acceso por Correo electrónico o Cédula, validaciones visuales,
              contraseña visible/oculta y transición simulada al inicio.
            </p>
            <Link
              to="/dev/acc?vista=iniciar-sesion"
              className={buttonStyles('primary', 'acc-catalog-action w-full')}
            >
              <LogIn size={18} aria-hidden="true" />
              Abrir Iniciar sesión
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC 04 · Crear cuenta</h3>
            <p>
              Registro de morador con invitación opcional, regla completa de
              contraseña y consentimiento explícito.
            </p>
            <Link
              to="/dev/acc?vista=registro"
              className={buttonStyles('primary', 'acc-catalog-action w-full')}
            >
              <UserPlus size={18} aria-hidden="true" />
              Abrir Crear cuenta
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC 05 · Validar morador</h3>
            <p>
              Comprobación de código de invitación del sector o consulta del
              estado de solicitud vecinal.
            </p>
            <Link
              to="/dev/acc?vista=validar-morador"
              className={buttonStyles('primary', 'acc-catalog-action w-full')}
            >
              <ShieldCheck size={18} aria-hidden="true" />
              Abrir Validar morador
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC 32 · Colaborador externo</h3>
            <p>
              Solicitud institucional sujeta a aprobación administrativa (fase
              visual sin endpoint en backend V2).
            </p>
            <Link
              to="/dev/acc?vista=colaborador"
              className={buttonStyles('primary', 'acc-catalog-action w-full')}
            >
              <Briefcase size={18} aria-hidden="true" />
              Abrir Colaborador externo
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC 08 · Recuperar contraseña</h3>
            <p>
              Solicitud de recuperación por correo o cédula estricta con código
              simulado y transición a nueva clave.
            </p>
            <Link
              to="/dev/acc?vista=recuperar"
              className={buttonStyles('primary', 'acc-catalog-action w-full')}
            >
              <KeyRound size={18} aria-hidden="true" />
              Abrir Recuperar contraseña
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC 10 · Nueva contraseña</h3>
            <p>
              Definición de nueva clave segura (regla F2), confirmación y estado
              de enlace expirado EST_02.
            </p>
            <Link
              to="/dev/acc?vista=nueva-contrasena"
              className={buttonStyles('primary', 'acc-catalog-action w-full')}
            >
              <KeyRound size={18} aria-hidden="true" />
              Abrir Nueva contraseña
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC 12 · Perfil y cuenta</h3>
            <p>
              Visualización de datos personales, sector asignado y acceso a
              gestión de perfil y seguridad.
            </p>
            <Link
              to="/dev/acc?vista=perfil"
              className={buttonStyles('primary', 'acc-catalog-action w-full')}
            >
              <User size={18} aria-hidden="true" />
              Abrir Mi perfil
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC 13 · Editar perfil</h3>
            <p>
              Actualización de datos de contacto y referencia domiciliaria con
              validaciones de fase visual.
            </p>
            <Link
              to="/dev/acc?vista=editar-perfil"
              className={buttonStyles('primary', 'acc-catalog-action w-full')}
            >
              <Edit3 size={18} aria-hidden="true" />
              Abrir Editar perfil
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC 14 · Cambiar contraseña</h3>
            <p>
              Gestión de seguridad desde el perfil con validación de clave
              actual y nueva regla fuerte.
            </p>
            <Link
              to="/dev/acc?vista=cambiar-contrasena"
              className={buttonStyles('primary', 'acc-catalog-action w-full')}
            >
              <KeyRound size={18} aria-hidden="true" />
              Abrir Cambiar clave
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC 26 · Unidad familiar</h3>
            <p>Listado y resumen del hogar, con alta visual de familiares en estado local.</p>
            <Link to="/dev/acc?vista=familia" className={buttonStyles('primary', 'acc-catalog-action w-full')}>
              <UsersRound size={18} aria-hidden="true" />
              Abrir Unidad familiar
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC 27 · Invitación comunitaria</h3>
            <p>Validación visual de código o enlace de invitación con estados ficticios.</p>
            <Link to="/dev/acc?vista=invitacion" className={buttonStyles('primary', 'acc-catalog-action w-full')}>
              <Link2 size={18} aria-hidden="true" />
              Abrir Invitación comunitaria
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC 31 · Acceso restringido</h3>
            <p>Respuesta clara para rol insuficiente, con motivo, permiso requerido y retorno seguro al catálogo.</p>
            <Link to="/dev/acc?vista=restringido" className={buttonStyles('primary', 'acc-catalog-action w-full')}>
              <LockKeyhole size={18} aria-hidden="true" />
              Abrir Acceso restringido
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC 33 · Traspaso de presidencia</h3>
            <p>Selección local de residente verificado, condiciones institucionales y confirmación doble EST_03.</p>
            <div className="acc-status-links">
              <Link to="/dev/acc?vista=presidencia" className={buttonStyles('primary', 'acc-status-link')}>
                <Crown size={18} aria-hidden="true" />
                Abrir traspaso
              </Link>
              <Link to="/dev/acc?vista=presidencia&modal=confirmar" className={buttonStyles('secondary', 'acc-status-link')}>
                <ShieldCheck size={18} aria-hidden="true" />
                Previsualizar EST_03
              </Link>
            </div>
          </article>

          <article className="acc-catalog-item">
            <h3>ACC EST_01 · Estados de cuenta</h3>
            <p>
              Vista directa de estados pendiente, rechazada, suspendida e
              inactiva con acciones simuladas.
            </p>
            <div className="acc-status-links">
              {STATUS_OPTIONS.map((option) => (
                <Link
                  key={option.key}
                  to={`/dev/acc?vista=estados&estado=${option.key}`}
                  className={buttonStyles('secondary', 'acc-status-link')}
                >
                  <ShieldAlert size={18} aria-hidden="true" />
                  {option.label}
                </Link>
              ))}
            </div>
          </article>
        </div>

        {activeView && (
          <p className="acc-demo-note">
            Vista «{activeView}» no reconocida.{' '}
            <button
              type="button"
              className="acc-text-link"
              onClick={backToCatalog}
            >
              Restablecer índice
            </button>
          </p>
        )}
      </Card>
    </>
  );
}
