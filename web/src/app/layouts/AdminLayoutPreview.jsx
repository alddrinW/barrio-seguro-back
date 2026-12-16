
import {
  Link,
  Navigate,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router';

import AdminLayout from './AdminLayout.jsx';
import { Card } from '../../shared/components/Card.jsx';
import { buttonStyles } from '../../shared/components/buttonStyles.js';

import {
  adminRoles,
  adminSections,
  getAdminPath,
} from '../navigation/adminNavigation.js';
import UsersManagementPage from '../../features/adm-seg/pages/UsersManagementPage.jsx';
import RolesPermissionsPage from '../../features/adm-seg/pages/RolesPermissionsPage.jsx';
import EditUserAccessPage from '../../features/adm-seg/pages/EditUserAccessPage.jsx';
import { users } from '../../features/adm-seg/data/mockUsers.js';

export default function AdminLayoutPreview() {
  const navigate = useNavigate();
  const { role, section } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  // Verificar el rol seleccionado.
  if (!role || !Object.hasOwn(adminRoles, role)) {
    return (
      <Navigate
        to={getAdminPath('directiva')}
        replace
      />
    );
  }

  const availableSections = adminSections[role];

  // Verificar la sección seleccionada.
  if (
    !section ||
    !Object.hasOwn(availableSections, section)
  ) {
    return (
      <Navigate
        to={getAdminPath(role)}
        replace
      />
    );
  }

  const currentSection = availableSections[section];

  function handleNavigate(nextSection) {
    navigate(getAdminPath(role, nextSection));
  }

  function changeRole(event) {
    navigate(getAdminPath(event.target.value));
  }

  function renderSectionContent() {
    if (section === 'usuarios') {
      const userId = searchParams.get('usuario');

      if (userId) {
        const user = users.find((item) => item.id === userId) ?? users[0];

        return (
          <EditUserAccessPage
            user={user}
            onBack={() => setSearchParams({})}
          />
        );
      }

      return (
        <UsersManagementPage
          onEdit={(user) => setSearchParams({ usuario: user.id })}
        />
      );
    }

    if (section === 'roles') {
      return <RolesPermissionsPage />;
    }

    return (
      <Card>
        {currentSection.module && (
          <span className="text-sm font-bold text-primary">
            {currentSection.module.toUpperCase()}
            {' · '}
            {currentSection.code}
          </span>
        )}

        <h2>{currentSection.title}</h2>
        <p className="text-muted">Pantalla pendiente de integración.</p>
        <p>
          La navegación de esta sección ya está preparada. Aquí se incorporará la
          interfaz correspondiente.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {currentSection.module && (
            <Link
              to={`/dev/${currentSection.module}`}
              className={buttonStyles('primary')}
            >
              Ver módulo en desarrollo
            </Link>
          )}

          <Link to="/dev" className={buttonStyles('secondary')}>
            Volver al catálogo
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <AdminLayout
      role={role}
      title={currentSection.title}
      active={section}
      userName="Usuario de prueba"
      onNavigate={handleNavigate}
      onAlerts={() => handleNavigate('alertas')}
      onProfile={() => handleNavigate('perfil')}
    >
      {/* Selector exclusivo de desarrollo */}
      <section className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface p-4">

        <label htmlFor="preview-role" className="font-semibold">
          Visualizar como:
        </label>

        <select
          id="preview-role"
          className="min-h-12 rounded-lg border border-muted bg-surface px-4 py-2.5 text-ink"
          value={role}
          onChange={changeRole}
        >
          {Object.entries(adminRoles).map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            )
          )}
        </select>

        <small>Modo demostración</small>

      </section>

      {renderSectionContent()}

    </AdminLayout>
  );
}
