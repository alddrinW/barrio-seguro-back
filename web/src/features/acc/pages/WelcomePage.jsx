import { useState } from 'react';
import { Link } from 'react-router';
import { LogIn, UserPlus, Info, ArrowRight } from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import logo from '../../../assets/logo-barrio-seguro.webp';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import '../styles/acc.css';

/**
 * Pantalla ACC 01 · Bienvenida.
 */
export default function WelcomePage({
  loginPath = '/dev/acc?vista=iniciar-sesion',
  onGoLogin,
  onGoRegister,
}) {
  const [registerNotice, setRegisterNotice] = useState(false);

  function handleRegisterClick() {
    if (onGoRegister) {
      onGoRegister();
      return;
    }
    setRegisterNotice(true);
  }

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

        <span className="text-sm font-bold text-primary">ACC 01 · Bienvenida</span>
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

          <Button variant="secondary" onClick={handleRegisterClick}>
            <UserPlus size={20} aria-hidden="true" />
            Crear cuenta
          </Button>
        </div>

        {registerNotice && (
          <div
            className="acc-alert acc-alert--info"
            role="status"
            aria-live="polite"
          >
            <Info size={20} aria-hidden="true" />
            <p>
              La vista <strong>04 · Crear cuenta</strong> se implementará en la
              siguiente entrega de ACC.
            </p>
          </div>
        )}

        <small className="text-muted">
          Entorno visual · Datos ficticios sin conexión a servidor
        </small>
      </Card>
    </section>
  );
}
