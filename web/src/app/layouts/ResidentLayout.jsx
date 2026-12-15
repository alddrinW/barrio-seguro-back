
import {
  House,
  Map,
  FileText,
  CalendarDays,
  Users,
  Phone,
  Bell,
  Siren,
  Check,
} from 'lucide-react';

import './resident-layout.css';
import logo from '../../assets/logo-barrio-seguro.webp';

const navigation = [
  { id: 'inicio', label: 'Inicio', icon: House },
  { id: 'mapa', label: 'Mapa', icon: Map },
  { id: 'avisos', label: 'Mis avisos', icon: FileText },
  { id: 'eventos', label: 'Eventos', icon: CalendarDays },
  { id: 'comunidad', label: 'Comunidad', icon: Users },
  { id: 'cuidado', label: 'Cuidar mi hogar', icon: House },
  { id: 'contactos', label: 'Contactos', icon: Phone },
];

export default function ResidentLayout({
  children,
  title = 'Inicio',
  active = 'inicio',
  onNavigate,
  onEmergency,
  onAlerts,
  onProfile,
}) {
  return (
    <div className="resident-layout">

      <a
        className="skip-link"
        href="#resident-content"
      >
        Saltar al contenido
      </a>

      {/* Menú lateral */}
      <aside className="resident-sidebar">

        <div className="resident-brand">
            <img
                src={logo}
                alt=""
                className="resident-brand-logo"
                width={56}
                height={56}
        />

          <div>
            <strong>BARRIO SEGURO</strong>
            <small>Jipiro · Loja</small>
          </div>
        </div>

        <nav
          className="resident-navigation"
          aria-label="Navegación del morador"
        >
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                className={`resident-nav-item ${
                  active === item.id
                    ? 'resident-nav-item--active'
                    : ''
                }`}
                aria-current={
                  active === item.id
                    ? 'page'
                    : undefined
                }
                onClick={() => onNavigate?.(item.id)}
              >
                <Icon size={22} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

      </aside>

      <div className="resident-workspace">

        {/* Encabezado */}
        <header className="resident-header">

          <strong className="resident-header-title">
            {title}
          </strong>

          <div className="resident-header-actions">

            <button
              type="button"
              className="resident-alerts-button"
              onClick={onAlerts}
            >
              <Bell size={21} aria-hidden="true" />
              Alertas
            </button>

            <button
              type="button"
              className="resident-profile"
              onClick={onProfile}
            >
              <span
                className="resident-avatar"
                aria-hidden="true"
              >
                AT
              </span>

              <span className="resident-profile-info">
                <strong>Ana Torres</strong>

                <small className="resident-verified">
                  <Check size={14} aria-hidden="true" />
                  Verificada
                </small>
              </span>
            </button>

          </div>
        </header>

        {/* Contenido de cada pantalla */}
        <main
          id="resident-content"
          className="resident-content"
          tabIndex={-1}
        >
          {children}
        </main>

        {/* Barra de emergencia */}
        <footer className="resident-footer">

          <div className="resident-emergency-info">
            <Phone size={22} aria-hidden="true" />

            <span>
              Si hay peligro inmediato, llama al 911.
            </span>
          </div>

          <button
            type="button"
            className="resident-emergency-button"
            onClick={onEmergency}
          >
            <Siren size={30} aria-hidden="true" />
            EMERGENCIA
          </button>

        </footer>

      </div>
    </div>
  );
}
