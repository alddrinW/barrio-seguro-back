import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';

import ModuleOverview from '../../shared/components/ModuleOverview.jsx';
import { Card } from '../../shared/components/Card.jsx';
import { buttonStyles } from '../../shared/components/buttonStyles.js';
import { modules } from '../../app/catalog.js';
import { getResidentPath } from '../../app/navigation/residentNavigation.js';
import { getEventPath } from './data/mockEvents.js';

const module = modules.find((item) => item.code === 'MOR-PART');

export default function Module() {
  return (
    <>
      <ModuleOverview module={module} />

      <Card className="mt-6">
        <h2>Pantallas implementadas</h2>

        <p className="text-muted">
          MOR-PART 16 · Eventos comunitarios (calendario, lista y Mi asistencia)
        </p>

        <Link to={getResidentPath('eventos')} className={buttonStyles('primary')}>
          Abrir eventos comunitarios
          <ArrowRight size={20} aria-hidden="true" />
        </Link>

        <p className="mt-6 text-muted">
          MOR-PART 17 · Detalle del evento (asistencia y cancelación)
        </p>

        <Link
          to={getEventPath('taller-uso-responsable')}
          className={buttonStyles('primary')}
        >
          Abrir detalle del evento
          <ArrowRight size={20} aria-hidden="true" />
        </Link>

        <p className="mt-6 text-muted">MOR-PART 23 · Comunidad</p>

        <Link to={getResidentPath('comunidad')} className={buttonStyles('primary')}>
          Abrir comunidad
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </Card>
    </>
  );
}