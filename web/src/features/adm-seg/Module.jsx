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

        <p className="text-muted">ADM-SEG 02 · Gestión de avisos</p>
        <Link to={getAdminPath('directiva', 'avisos')} className={buttonStyles('primary')}>
          Abrir gestión de avisos
          <ArrowRight size={20} aria-hidden="true" />
        </Link>

        <p className="mt-6 text-muted">ADM-SEG 03 · Detalle y estado del aviso</p>
        <Link to={`${getAdminPath('directiva', 'avisos')}?aviso=AV-208`} className={buttonStyles('secondary')}>
          Abrir detalle
          <ArrowRight size={20} aria-hidden="true" />
        </Link>

        <p className="mt-6 text-muted">ADM-SEG 33 · Reportes por validar</p>
        <Link to={getAdminPath('directiva', 'reportes')} className={buttonStyles('primary')}>
          Abrir reportes
          <ArrowRight size={20} aria-hidden="true" />
        </Link>

        <p className="mt-6 text-muted">ADM-SEG 35 · Reglas de validación</p>
        <Link to={getAdminPath('presidencia', 'reglas')} className={buttonStyles('secondary')}>
          Abrir reglas
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </Card>
    </>
  );
}
