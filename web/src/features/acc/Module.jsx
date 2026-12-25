import { Link, useSearchParams } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  LogIn,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import ModuleOverview from '../../shared/components/ModuleOverview.jsx';
import { Card } from '../../shared/components/Card.jsx';
import { modules } from '../../app/catalog.js';
import WelcomePage from './pages/WelcomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import AccountStatus from './components/AccountStatus.jsx';
import { ACCOUNT_STATUS, MOCK_ACC_USERS } from './data/mockAcc.js';
import { buttonStyles } from '../../shared/components/buttonStyles.js';
import './styles/acc.css';

const accModule = modules.find((item) => item.code === 'ACC');

const STATUS_OPTIONS = [
  { key: ACCOUNT_STATUS.PENDIENTE, label: 'Pendiente' },
  { key: ACCOUNT_STATUS.RECHAZADO, label: 'Rechazada' },
  { key: ACCOUNT_STATUS.SUSPENDIDO, label: 'Suspendida' },
  { key: ACCOUNT_STATUS.INACTIVO, label: 'Inactiva' },
];

export default function Module() {
  const [params, setParams] = useSearchParams();
  const activeView = params.get('vista');
  const activeStatus = params.get('estado') || ACCOUNT_STATUS.PENDIENTE;

  function openView(view, extra = {}) {
    setParams({ vista: view, ...extra });
  }

  function backToCatalog() {
    setParams({});
  }

  if (
    activeView === 'bienvenida' ||
    activeView === 'iniciar-sesion' ||
    activeView === 'estados'
  ) {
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
              to={`/dev/acc?vista=estados&estado=${activeStatus}`}
              className="acc-module-tab"
              aria-current={activeView === 'estados' ? 'page' : undefined}
            >
              EST_01 · Estados de cuenta
            </Link>
          </nav>
        </div>

        {activeView === 'bienvenida' && (
          <WelcomePage onGoLogin={() => openView('iniciar-sesion')} />
        )}

        {activeView === 'iniciar-sesion' && (
          <LoginPage onGoWelcome={() => openView('bienvenida')} />
        )}

        {activeView === 'estados' && (
          <section aria-labelledby="acc-states-title">
            <header
              className="acc-auth-header"
              style={{ textAlign: 'center' }}
            >
              <span className="text-sm font-bold text-primary">ACC EST_01 · Vista previa directa</span>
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
        <h2>Pantallas implementadas · Entrega 1</h2>
        <p className="text-muted">
          Previsualización visual con datos ficticios de la rama{' '}
          <code>feature/web-acc-login</code>.
        </p>

        <div className="acc-catalog-grid">
          <article className="acc-catalog-item">
            <h3>ACC 01 · Bienvenida</h3>
            <p>
              Presentación de Barrio Seguro y accesos hacia Iniciar sesión o
              Crear cuenta.
            </p>
            <Link
              to="/dev/acc?vista=bienvenida"
              className={buttonStyles('primary')}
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
              className={buttonStyles('primary')}
            >
              <LogIn size={18} aria-hidden="true" />
              Abrir Iniciar sesión
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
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
                  className={buttonStyles('secondary')}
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
