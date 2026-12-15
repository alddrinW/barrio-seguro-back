import { useState } from 'react';
import { Link } from 'react-router';
import {
  LogIn,
  UserPlus,
  MapPin,
  BellRing,
  Users,
  ShieldCheck,
  Info,
  ArrowRight,
} from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { Button } from '../../../shared/components/Button.jsx';
import logo from '../../../assets/logo-barrio-seguro.webp';
import '../styles/acc.css';

const HIGHLIGHTS = [
  {
    id: 'mapa',
    title: 'Mapa comunitario',
    description: 'Ubica puntos seguros, lugares clave e incidentes del sector en un solo lugar.',
    icon: MapPin,
  },
  {
    id: 'avisos',
    title: 'Avisos y emergencias',
    description: 'Reporta novedades del barrio y recibe alertas oportunas de la directiva.',
    icon: BellRing,
  },
  {
    id: 'comunidad',
    title: 'Participación vecinal',
    description: 'Mantente al día con eventos, votaciones y grupos de coordinación.',
    icon: Users,
  },
  {
    id: 'respaldo',
    title: 'Acceso verificado',
    description: 'Cada cuenta es validada por la directiva para resguardar a los moradores.',
    icon: ShieldCheck,
  },
];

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
      className="acc-welcome"
      aria-labelledby="acc-welcome-title"
    >
      <Card className="acc-welcome-hero">
        <div className="acc-brand-header">
          <img
            src={logo}
            alt="Logotipo de Barrio Seguro"
            className="acc-brand-logo"
            width={60}
            height={60}
          />
          <div className="acc-brand-title">
            <strong>BARRIO SEGURO</strong>
            <small className="muted">Jipiro · Loja · Acceso vecinal</small>
          </div>
        </div>

        <span className="eyebrow">ACC 01 · Bienvenida</span>
        <h1 id="acc-welcome-title">
          Tu comunidad organizada y conectada en un solo lugar
        </h1>
        <p className="acc-welcome-lead">
          Ingresa con tu cuenta de morador para consultar el mapa del barrio,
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
            <Link to={loginPath} className="button button--primary">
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
              La pantalla <strong>04 · Crear cuenta</strong> se implementará en la
              siguiente entrega de ACC. Mientras tanto puedes probar{' '}
              <strong>02 · Iniciar sesión</strong> con las cuentas ficticias.
            </p>
          </div>
        )}

        <small className="muted">
          Entorno visual de desarrollo · Sin datos reales ni autenticación de servidor
        </small>
      </Card>

      <Card className="acc-welcome-panel" aria-labelledby="acc-highlights-title">
        <h2 id="acc-highlights-title">¿Qué encontrarás al ingresar?</h2>
        <ul className="acc-feature-list">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id} className="acc-feature-item">
                <span className="acc-feature-icon" aria-hidden="true">
                  <Icon size={22} />
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </section>
  );
}
