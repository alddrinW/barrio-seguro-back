import { Link } from 'react-router';
import { AlertTriangle, CheckCircle2, Clock3, Siren, Users } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { getAdminPath } from '../../../app/navigation/adminNavigation.js';
import { directivaStats, recentValidations } from '../data/mockDirectiva.js';

const iconById = {
  moradores: Users,
  pendientes: Clock3,
  avisos: CheckCircle2,
  emergencias: Siren,
};

export default function DirectivaSummaryPage({ role = 'directiva' }) {
  return (
    <div className="grid gap-6">
      <section
        className="grid grid-cols-4 gap-4 max-[1100px]:grid-cols-2 max-[620px]:grid-cols-1"
        aria-label="Resumen general"
      >
        {directivaStats.map((stat) => {
          const Icon = iconById[stat.id];
          const urgent = stat.id === 'pendientes' || stat.id === 'emergencias';

          return (
            <Card key={stat.id} className={urgent ? 'border-warning-border' : ''}>
              <span className="mb-4 grid size-11 place-items-center rounded-lg bg-primary-soft text-primary">
                <Icon size={23} aria-hidden="true" />
              </span>
              <strong className="block text-[30px] leading-none">{stat.value}</strong>
              <h2 className="mb-1 mt-3 text-base">{stat.label}</h2>
              <small>{stat.detail}</small>
            </Card>
          );
        })}
      </section>

      <div className="grid grid-cols-[minmax(0,1.45fr)_minmax(280px,.55fr)] gap-6 max-[950px]:grid-cols-1">
        <Card>
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2>Validaciones recientes</h2>
              <p className="text-muted">Solicitudes que requieren seguimiento</p>
            </div>
            <Link
              to={getAdminPath(role, 'moradores')}
              className={buttonStyles('secondary')}
            >
              Ver moradores
            </Link>
          </div>

          <ul className="m-0 list-none p-0">
            {recentValidations.map((item) => (
              <li key={item.id} className="flex items-center gap-4 border-t border-line py-4 first:border-t-0">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-soft font-bold text-primary">
                  {item.name.split(' ').map((word) => word[0]).join('')}
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block">{item.name}</strong>
                  <small>{item.sector} · {item.date}</small>
                </span>
                <Status tone="warning">Por revisar</Status>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <span className="mb-4 grid size-11 place-items-center rounded-lg bg-warning-soft text-warning">
            <AlertTriangle size={23} aria-hidden="true" />
          </span>
          <h2>Prioridades de hoy</h2>
          <ul className="mb-5 grid gap-3 pl-5">
            <li>3 solicitudes urgentes</li>
            <li>2 emergencias sin asignar</li>
            <li>1 aviso necesita moderación</li>
          </ul>
          <Link
            to={getAdminPath(role, 'emergencias')}
            className={buttonStyles('primary', 'w-full')}
          >
            Revisar emergencias
          </Link>
        </Card>
      </div>
    </div>
  );
}
