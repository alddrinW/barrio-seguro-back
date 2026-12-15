
import {
  Link,
  Navigate,
  useNavigate,
  useParams,
} from 'react-router';

import AdminLayout from './AdminLayout.jsx';

import {
  adminRoles,
  adminSections,
  getAdminPath,
} from '../navigation/adminNavigation.js';

export default function AdminLayoutPreview() {
  const navigate = useNavigate();
  const { role, section } = useParams();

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
      <section className="admin-preview-controls">

        <label htmlFor="preview-role">
          Visualizar como:
        </label>

        <select
          id="preview-role"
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

      <h1>{currentSection.title}</h1>

      <section className="card">

        {currentSection.module && (
          <span className="eyebrow">
            {currentSection.module.toUpperCase()}
            {' · '}
            {currentSection.code}
          </span>
        )}

        <h2>{currentSection.title}</h2>

        <p className="muted">
          Pantalla pendiente de integración.
        </p>

        <p>
          La navegación de esta sección ya está
          preparada. Aquí se incorporará la
          interfaz correspondiente.
        </p>

        <div className="admin-preview-actions">

          {currentSection.module && (
            <Link
              to={`/dev/${currentSection.module}`}
              className="button button--primary"
            >
              Ver módulo en desarrollo
            </Link>
          )}

          <Link
            to="/dev"
            className="button button--secondary"
          >
            Volver al catálogo
          </Link>

        </div>

      </section>

    </AdminLayout>
  );
}
