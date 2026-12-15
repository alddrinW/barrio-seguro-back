import { lazy } from 'react';
import ModuleOverview from '../../shared/components/ModuleOverview.jsx';
import { ScreenViewer } from '../../shared/components/ScreenViewer.jsx';
import { modules } from '../../app/catalog.js';

const module = modules.find((item) => item.code === 'ADM-DAT');

const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage.jsx'));
const SuperadminDashboardPage = lazy(() => import('./pages/SuperadminDashboardPage.jsx'));
const PoliceDashboardPage = lazy(() => import('./pages/PoliceDashboardPage.jsx'));

// Cada entrada abre una pantalla o un estado (modal) con datos ficticios. Ver README.md.
const screens = [
  { id: '10', code: '10', title: 'Estadísticas', component: AnalyticsPage },
  { id: '10a', code: '10A', title: 'Exportar CSV', component: AnalyticsPage, props: { initialModal: 'export' } },
  { id: '23', code: '23', title: 'Resumen de Superadmin', component: SuperadminDashboardPage },
  { id: '24', code: '24', title: 'Centro operativo policial', component: PoliceDashboardPage },
  { id: '24r', code: '24', title: 'Responder caso', component: PoliceDashboardPage, props: { initialModal: 'respond' } },
  { id: '24c', code: '24', title: 'Caso ya respondido (409)', component: PoliceDashboardPage, props: { initialModal: 'conflict' } },
];

export default function Module() {
  return (
    <>
      <ModuleOverview module={module} />
      <ScreenViewer screens={screens} />
    </>
  );
}
