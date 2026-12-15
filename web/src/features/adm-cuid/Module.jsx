import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';

import { Card } from '../../shared/components/Card.jsx';
import { buttonStyles } from '../../shared/components/buttonStyles.js';
import ModuleOverview from '../../shared/components/ModuleOverview.jsx';
import { modules } from '../../app/catalog.js';
import { getAdminPath } from '../../app/navigation/adminNavigation.js';

const module = modules.find((item) => item.code === 'ADM-CUID');

const screens = [
  ['08 · Contactos institucionales', getAdminPath('directiva', 'contactos')],
  ['09 · Agregar contacto', `${getAdminPath('directiva', 'contactos')}?vista=agregar`],
  ['20 · Vigilancia de casas vacías', getAdminPath('directiva', 'vigilancia')],
  ['21 · Asignar vigilancia', `${getAdminPath('directiva', 'vigilancia')}?vista=asignar&solicitud=VG-008`],
  ['21C · Historial con inspección', `${getAdminPath('directiva', 'vigilancia')}?vista=historial&solicitud=VG-007`],
  ['22 · Registrar inspección', `${getAdminPath('directiva', 'vigilancia')}?vista=inspeccion&solicitud=VG-007`],
  ['55 · Registro reservado de apoyo', getAdminPath('directiva', 'apoyo')],
  ['56 · Red de apoyo autorizada', `${getAdminPath('directiva', 'apoyo')}?vista=red&registro=R-014`],
];

export default function Module() {
  return (
    <>
      <ModuleOverview module={module} />

      <Card className="mt-6">
        <h2>Pantallas implementadas</h2>
        <p className="text-muted">
          Datos de ejemplo. Estas pantallas no consultan viviendas, personas ni solicitudes reales.
        </p>
        <div className="mt-4 grid gap-3">
          {screens.map(([label, to]) => (
            <Link key={label} to={to} className={buttonStyles('primary')}>
              {label}
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </Card>
    </>
  );
}
