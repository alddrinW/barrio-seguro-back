
import { useState } from 'react';

import {
  Link,
  Navigate,
  useNavigate,
  useParams,
} from 'react-router';

import ResidentLayout from './ResidentLayout.jsx';
import EmergencyDialog from './EmergencyDialog.jsx';

import {
  residentSections,
  getResidentPath,
} from '../navigation/residentNavigation.js';

export default function ResidentLayoutPreview() {
  const navigate = useNavigate();
  const { section } = useParams();

  const [emergencyStep, setEmergencyStep] =
    useState(null);

  // Validar la sección.
  if (
    !section ||
    !Object.hasOwn(residentSections, section)
  ) {
    return (
      <Navigate
        to={getResidentPath('inicio')}
        replace
      />
    );
  }

  const currentSection = residentSections[section];

  function handleNavigate(nextSection) {
    setEmergencyStep(null);
    navigate(getResidentPath(nextSection));
  }

  function handleEmergency() {
    setEmergencyStep('confirm');
  }

  function handleConfirmEmergency() {
    setEmergencyStep('completed');
  }

  function handleCloseEmergency() {
    setEmergencyStep(null);
  }

  return (
    <>
      <ResidentLayout
        title={currentSection.title}
        active={section}
        onNavigate={handleNavigate}
        onAlerts={() => handleNavigate('alertas')}
        onProfile={() => handleNavigate('perfil')}
        onEmergency={handleEmergency}
      >

        <h1>
          {section === 'inicio'
            ? 'Hola, Ana.'
            : currentSection.title}
        </h1>

        <section className="card">

          <span className="eyebrow">
            {currentSection.module.toUpperCase()}
            {' · '}
            {currentSection.code}
          </span>

          <h2>{currentSection.title}</h2>

          <p className="muted">
            Pantalla pendiente de integración.
          </p>

          <p>
            La navegación de esta sección ya está
            preparada. Aquí se incorporará la interfaz
            correspondiente.
          </p>

          <div className="resident-preview-actions">

            <Link
              to={`/dev/${currentSection.module}`}
              className="button button--primary"
            >
              Ver módulo en desarrollo
            </Link>

            <Link
              to="/dev"
              className="button button--secondary"
            >
              Volver al catálogo
            </Link>

          </div>

        </section>

      </ResidentLayout>

      <EmergencyDialog
        step={emergencyStep}
        onConfirm={handleConfirmEmergency}
        onClose={handleCloseEmergency}
      />
    </>
  );
}
