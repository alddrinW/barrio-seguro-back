import { Link } from 'react-router';
import { LogIn, UserPlus, ArrowRight, ShieldCheck } from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import logo from '../../../assets/logo-barrio-seguro.webp';
import '../styles/acc.css';

/**
 * Pantalla ACC 01 · Bienvenida.
 */
export default function WelcomePage({
  loginPath = '/dev/acc?vista=iniciar-sesion',
  registerPath = '/dev/acc?vista=registro',
  validationPath = '/dev/acc?vista=validar-morador',
  onGoLogin,
  onGoRegister,
  onGoValidation,
}) {
  return (
    <section
      className="acc-welcome-shell"
      aria-labelledby="acc-welcome-title"
    >
      <Card className="acc-welcome-card">
        <div className="acc-brand-header">
          <img
            src={logo}
            alt="Logotipo de Barrio Seguro"
            className="acc-brand-logo"
            width={56}
            height={56}
          />
          <div className="acc-brand-title">
            <strong>BARRIO SEGURO</strong>
            <small className="text-muted">Jipiro · Loja</small>
          </div>
        </div>

        <span className="text-sm font-bold text-primary">
          ACC 01 · Bienvenida
        </span>
        <h1 id="acc-welcome-title">Tu barrio conectado y seguro</h1>
        <p className="acc-welcome-lead">
          Ingresa con tu cuenta de morador para consultar el mapa comunitario,
          enviar avisos vecinales y coordinar el cuidado de tu hogar.
        </p>

        <div className="acc-welcome-actions">
          {onGoLogin ? (
            <Button variant="primary" onClick={onGoLogin}>
              <LogIn size={20} aria-hidden="true" />
              Iniciar sesión
              <ArrowRight size={18} aria-hidden="true" />
            </Button>
          ) : (
            <Link to={loginPath} className={buttonStyles('primary')}>
              <LogIn size={20} aria-hidden="true" />
              Iniciar sesión
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          )}

          {onGoRegister ? (
            <Button variant="secondary" onClick={onGoRegister}>
              <UserPlus size={20} aria-hidden="true" />
              Crear cuenta
            </Button>
          ) : (
            <Link to={registerPath} className={buttonStyles('secondary')}>
              <UserPlus size={20} aria-hidden="true" />
              Crear cuenta
            </Link>
          )}
        </div>

        <div className="acc-form-links">
          {onGoValidation ? (
            <button
              type="button"
              className="acc-text-link"
              onClick={onGoValidation}
            >
              <ShieldCheck size={17} aria-hidden="true" />
              Validar código o estado de solicitud
            </button>
          ) : (
            <Link to={validationPath} className="acc-text-link">
              <ShieldCheck size={17} aria-hidden="true" />
              Validar código o estado de solicitud
            </Link>
          )}
        </div>

        <small className="text-muted">
          Entorno visual · Datos ficticios sin conexión a servidor
        </small>
      </Card>
    </section>
  );
}
