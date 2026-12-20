
import { useState } from 'react';

import {
  Link,
  Navigate,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router';

import ResidentLayout from './ResidentLayout.jsx';
import { Card } from '../../shared/components/Card.jsx';
import { buttonStyles } from '../../shared/components/buttonStyles.js';
import EmergencyDialog from './EmergencyDialog.jsx';

import {
  residentSections,
  getResidentPath,
} from '../navigation/residentNavigation.js';

import ResidentHomePage from
  '../../features/mor-map/pages/ResidentHomePage.jsx';

import ResidentMapPage from
  '../../features/mor-map/pages/ResidentMapPage.jsx';

import MorCuidExperience from
  '../../features/mor-cuid/MorCuidExperience.jsx';

import OfficialContactsPage from
  '../../features/mor-cuid/pages/OfficialContactsPage.jsx';

export default function ResidentLayoutPreview() {
  const navigate = useNavigate();
  const { section } = useParams();
  const [searchParams] = useSearchParams();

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

  const isNewReport =
    section === 'avisos' &&
    searchParams.get('accion') === 'nuevo';

  const pageTitle = isNewReport
    ? 'Nuevo aviso'
    : currentSection.title;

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
        title={pageTitle}
        active={section}
        onNavigate={handleNavigate}
        onAlerts={() => handleNavigate('alertas')}
        onProfile={() => handleNavigate('perfil')}
        onEmergency={handleEmergency}
      >

        {section === 'inicio' ? (

          <ResidentHomePage firstName="Ana" />

        ) : section === 'mapa' ? (

          <ResidentMapPage />

        ) : section === 'cuidado' ? (

          <MorCuidExperience onEmergency={handleEmergency} />

        ) : section === 'contactos' ? (

          <OfficialContactsPage
            onOpenHelp={() => {
              navigate(`${getResidentPath('cuidado')}?vista=ayuda`);
            }}
          />

        ) : (

          <>
            <h1>{pageTitle}</h1>

            <Card>

              <span className="text-sm font-bold text-primary">
                {currentSection.module.toUpperCase()}

                {!isNewReport && (
                  <> · {currentSection.code}</>
                )}
              </span>

              <h2>{pageTitle}</h2>

              <p className="text-muted">
                Pantalla pendiente de integración.
              </p>

              <p>
                La navegación de esta sección ya está
                preparada. Aquí se incorporará la
                interfaz correspondiente.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">

                <Link
                  to={`/dev/${currentSection.module}`}
                  className={buttonStyles('primary')}
                >
                  Ver módulo en desarrollo
                </Link>

                <Link
                  to="/dev"
                  className={buttonStyles('secondary')}
                >
                  Volver al catálogo
                </Link>

              </div>

            </Card>
          </>

        )}

      </ResidentLayout>

      <EmergencyDialog
        step={emergencyStep}
        onConfirm={handleConfirmEmergency}
        onClose={handleCloseEmergency}
      />
    </>
  );
}
