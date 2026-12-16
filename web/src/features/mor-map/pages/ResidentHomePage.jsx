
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

import { cn } from '../../../shared/lib/cn.js';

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
      className={cn(
        'flex min-h-[156px] min-w-0 items-center gap-6 rounded-xl border border-line bg-surface p-7 text-ink no-underline transition-[background-color,border-color,box-shadow] duration-150 ease-[ease] hover:border-primary hover:bg-action-hover hover:shadow-card-hover motion-reduce:transition-none max-[1200px]:min-h-[132px] max-[1200px]:gap-4 max-[1200px]:p-5',
        action.featured &&
          'border-warning-border bg-warning-soft hover:border-warning hover:bg-warning-soft-hover',
      )}
    >
      <span
        className={cn(
          'grid size-[88px] shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary max-[1200px]:size-[68px] max-[1200px]:[&>svg]:size-[34px]',
          action.featured && 'bg-warning-accent text-warning',
        )}
        aria-hidden="true"
      >
        <Icon size={42} />
      </span>

      <span className="min-w-0 flex-1 text-[26px] leading-[1.3] font-bold max-[1200px]:text-[22px]">
        {action.title}
      </span>

      <ChevronRight
        className={cn('shrink-0 text-primary', action.featured && 'text-warning')}
        size={26}
        aria-hidden="true"
      />
    </Link>
  );
}

function ActivityItem({ activity }) {
  const Icon = activity.icon;

  return (
    <li className="border-t border-line first:border-t-0">
      <Link
        to={activity.to}
        className="flex min-h-[92px] items-center gap-4 rounded-lg px-6 py-[18px] text-ink no-underline hover:bg-canvas max-[950px]:p-4"
      >
        <span
          className="grid size-[52px] shrink-0 place-items-center rounded-[10px] bg-primary-soft text-primary"
          aria-hidden="true"
        >
          <Icon size={24} />
        </span>

        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <strong className="text-xl leading-[1.35] max-[950px]:text-lg">{activity.title}</strong>

          <span className="text-base text-muted">
            {activity.description}
          </span>
        </span>

        <ChevronRight
          className="shrink-0 text-muted"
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
    <div className="w-full">

      <header className="mb-8">
        <h1 className="m-0 text-4xl leading-[1.25] font-bold text-ink max-[950px]:text-[30px]">Hola, {firstName}.</h1>
      </header>

      {/* Accesos principales en cuatro cuadrantes */}
      <section
        className="mb-6 grid grid-cols-2 gap-6 max-[950px]:grid-cols-1 max-[950px]:gap-4"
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
        aria-labelledby="mor-home-recent-title"
      >
        <h2 id="mor-home-recent-title" className="m-0 mb-4 text-[26px] font-bold max-[950px]:text-2xl">
          Actividad reciente
        </h2>

        <ul className="m-0 list-none rounded-xl border border-line bg-surface p-0">
          {recentActivity.map((activity) => (
            <ActivityItem
              key={activity.id}
              activity={activity}
            />
          ))}
        </ul>

        <small className="mt-2 block text-[13px]">
          Datos de demostración
        </small>
      </section>

    </div>
  );
}
