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

        <p className="text-muted">ADM-SEG 14 · Gestión de usuarios</p>
        <Link to={getAdminPath('superadmin', 'usuarios')} className={buttonStyles('primary')}>
          Abrir usuarios
          <ArrowRight size={20} aria-hidden="true" />
        </Link>

        <p className="mt-6 text-muted">ADM-SEG 15 · Roles y permisos</p>
        <Link to={getAdminPath('superadmin', 'roles')} className={buttonStyles('primary')}>
          Abrir roles
          <ArrowRight size={20} aria-hidden="true" />
        </Link>

        <p className="mt-6 text-muted">ADM-SEG 32 · Editar usuario y acceso</p>
        <Link to={`${getAdminPath('superadmin', 'usuarios')}?usuario=USR-2401`} className={buttonStyles('secondary')}>
          Abrir edición
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </Card>
    </>
  );
}
