import ModuleOverview from '../../shared/components/ModuleOverview.jsx';
import { modules } from '../../app/catalog.js';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Card } from '../../shared/components/Card.jsx';
import { buttonStyles } from '../../shared/components/buttonStyles.js';
import { getAdminPath } from '../../app/navigation/adminNavigation.js';

const module = modules.find((item) => item.code === 'ADM-SEG');

export default function Module() {
  return (
    <>
      <ModuleOverview module={module} />

      <Card className="mt-6">
        <h2>Pantallas implementadas</h2>

        <p className="text-muted">ADM-SEG 01 · Resumen de la directiva</p>
        <Link
          to={getAdminPath('directiva', 'resumen')}
          className={buttonStyles('primary')}
        >
          Abrir resumen
          <ArrowRight size={20} aria-hidden="true" />
        </Link>

        <p className="mt-6 text-muted">ADM-SEG 04 · Validación de moradores</p>
        <Link
          to={getAdminPath('directiva', 'moradores')}
          className={buttonStyles('primary')}
        >
          Abrir validaciones
          <ArrowRight size={20} aria-hidden="true" />
        </Link>

        <p className="mt-6 text-muted">ADM-SEG 05 · Revisar pertenencia</p>
        <Link
          to={`${getAdminPath('directiva', 'moradores')}?solicitud=sol-1048`}
          className={buttonStyles('secondary')}
        >
          Abrir revisión
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </Card>
    </>
  );
}
