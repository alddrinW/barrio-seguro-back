import { Link } from 'react-router';
import { ArrowRight, House } from 'lucide-react';

import ModuleOverview from '../../shared/components/ModuleOverview.jsx';
import { modules } from '../../app/catalog.js';
import { getResidentPath } from '../../app/navigation/residentNavigation.js';

const module = modules.find((item) => item.code === 'MOR-CUID');

const screens = [
  {
    code: '19',
    title: 'Cuidar mi hogar',
    to: getResidentPath('cuidado'),
  },
  {
    code: '20',
    title: 'Registrar ausencia',
    to: `${getResidentPath('cuidado')}?vista=ausencia`,
  },
  {
    code: '21',
    title: 'Solicitar vigilancia',
    to: `${getResidentPath('cuidado')}?vista=vigilancia`,
  },
  {
    code: '22',
    title: 'Seguimiento en revisión',
    to: `${getResidentPath('cuidado')}?vista=seguimiento&solicitud=CV-015`,
  },
  {
    code: '22D',
    title: 'Historial finalizado',
    to: `${getResidentPath('cuidado')}?vista=seguimiento&solicitud=CV-014`,
  },
  {
    code: '24',
    title: 'Contactos oficiales',
    to: getResidentPath('contactos'),
  },
  {
    code: '49',
    title: 'Ayuda en privado',
    to: `${getResidentPath('cuidado')}?vista=ayuda`,
  },
];

export default function Module() {
  return (
    <>
      <ModuleOverview module={module} />

      <section className="card" style={{ marginTop: '24px' }}>
        <h2>Pantallas implementadas</h2>
        <p className="muted">
          Interfaces con datos ficticios. La navegación usa el layout compartido del morador.
        </p>

        {screens.map((screen) => (
          <p key={screen.code}>
            <span className="muted">MOR-CUID {screen.code}</span>
            <br />
            <Link to={screen.to} className="button button--primary">
              {screen.code === '19' && (
                <House size={20} aria-hidden="true" />
              )}
              Abrir {screen.title}
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </p>
        ))}
      </section>
    </>
  );
}
