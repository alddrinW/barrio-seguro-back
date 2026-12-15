
import { Link } from 'react-router';

import {
  CirclePlus,
  Map,
  CalendarDays,
  House,
  FileText,
  ChevronRight,
} from 'lucide-react';

import {
  getResidentPath,
} from '../../../app/navigation/residentNavigation.js';

import '../styles/resident-home.css';

// Accesos principales del morador.
const quickActions = [
  {
    id: 'nuevo-aviso',
    title: 'Nuevo aviso',
    icon: CirclePlus,
    to: `${getResidentPath('avisos')}?accion=nuevo`,
    featured: true,
  },
  {
    id: 'mapa',
    title: 'Mapa del barrio',
    icon: Map,
    to: getResidentPath('mapa'),
  },
  {
    id: 'eventos',
    title: 'Próximos eventos',
    icon: CalendarDays,
    to: getResidentPath('eventos'),
  },
  {
    id: 'cuidado',
    title: 'Cuidar mi hogar',
    icon: House,
    to: getResidentPath('cuidado'),
  },
];

// Información ficticia para desarrollo visual.
const recentActivity = [
  {
    id: 'aviso-demo-01',
    title: 'Luz de la calle dañada',
    description: 'Enviado para atención · Hoy, 10:05',
    icon: FileText,
    to: getResidentPath('avisos'),
  },
  {
    id: 'evento-demo-01',
    title: 'Taller de uso responsable de Barrio Seguro',
    description: 'Casa comunal · 4 dic. 2026 · 16:00',
    icon: CalendarDays,
    to: getResidentPath('eventos'),
  },
];

function QuickActionCard({ action }) {
  const Icon = action.icon;

  return (
    <Link
      to={action.to}
      className={`mor-home-action ${
        action.featured
          ? 'mor-home-action--featured'
          : ''
      }`}
    >
      <span
        className="mor-home-action-icon"
        aria-hidden="true"
      >
        <Icon size={42} />
      </span>

      <span className="mor-home-action-title">
        {action.title}
      </span>

      <ChevronRight
        className="mor-home-action-arrow"
        size={26}
        aria-hidden="true"
      />
    </Link>
  );
}

function ActivityItem({ activity }) {
  const Icon = activity.icon;

  return (
    <li className="mor-home-activity-item">
      <Link
        to={activity.to}
        className="mor-home-activity-link"
      >
        <span
          className="mor-home-activity-icon"
          aria-hidden="true"
        >
          <Icon size={24} />
        </span>

        <span className="mor-home-activity-info">
          <strong>{activity.title}</strong>

          <span className="mor-home-activity-description">
            {activity.description}
          </span>
        </span>

        <ChevronRight
          className="mor-home-activity-arrow"
          size={22}
          aria-hidden="true"
        />
      </Link>
    </li>
  );
}

export default function ResidentHomePage({
  firstName = 'Ana',
}) {
  return (
    <div className="mor-home">

      <header className="mor-home-heading">
        <h1>Hola, {firstName}.</h1>
      </header>

      {/* Accesos principales en cuatro cuadrantes */}
      <section
        className="mor-home-actions"
        aria-label="Accesos principales"
      >
        {quickActions.map((action) => (
          <QuickActionCard
            key={action.id}
            action={action}
          />
        ))}
      </section>

      {/* Actividad reciente */}
      <section
        className="mor-home-recent"
        aria-labelledby="mor-home-recent-title"
      >
        <h2 id="mor-home-recent-title">
          Actividad reciente
        </h2>

        <ul className="mor-home-activity-list">
          {recentActivity.map((activity) => (
            <ActivityItem
              key={activity.id}
              activity={activity}
            />
          ))}
        </ul>

        <small className="mor-home-demo-note">
          Datos de demostración
        </small>
      </section>

    </div>
  );
}
