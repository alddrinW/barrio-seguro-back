import { Link } from 'react-router';

import { tabClass } from '../ui.js';

// Navegación entre las secciones de Comunidad. Los enlaces usan ?pantalla=<id> del visor.
export function CommunityTabs({
  active,
  groupsHref = '?pantalla=41',
  noticesHref = '?pantalla=42',
  pollsHref = '?pantalla=43',
  requestsHref = '?pantalla=sol',
}) {
  const tabs = [
    { id: 'grupos', label: 'Grupos', href: groupsHref },
    { id: 'anuncios', label: 'Anuncios', href: noticesHref },
    { id: 'votaciones', label: 'Votaciones', href: pollsHref },
    { id: 'solicitudes', label: 'Solicitudes de obra', href: requestsHref },
  ];

  return (
    <nav aria-label="Secciones de Comunidad">
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {tabs.map((tab) => (
          <li key={tab.id}>
            {tab.id === active ? (
              <span aria-current="page" className={tabClass('active')}>{tab.label}</span>
            ) : tab.href ? (
              <Link to={tab.href} className={tabClass('idle')}>{tab.label}</Link>
            ) : (
              <span
                aria-disabled="true"
                title="Disponible al integrar las solicitudes de obra"
                className={tabClass('disabled')}
              >
                {tab.label}
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
