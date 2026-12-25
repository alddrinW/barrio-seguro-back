import { lazy } from 'react';
import ModuleOverview from '../../shared/components/ModuleOverview.jsx';
import { ScreenViewer } from '../../shared/components/ScreenViewer.jsx';
import { modules } from '../../app/catalog.js';

const module = modules.find((item) => item.code === 'ADM-INT');

const LinkedNeighborhoodsPage = lazy(() => import('./pages/LinkedNeighborhoodsPage.jsx'));
const PresidencyMessagesPage = lazy(() => import('./pages/PresidencyMessagesPage.jsx'));
const InterNeighborhoodStatsPage = lazy(() => import('./pages/InterNeighborhoodStatsPage.jsx'));
const NotificationCatalogPage = lazy(() => import('./pages/NotificationCatalogPage.jsx'));

// Cada entrada abre una pantalla o un estado (modal) con datos ficticios. Ver README.md.
const screens = [
  { id: '41', code: '41', title: 'Barrios vinculados', component: LinkedNeighborhoodsPage },
  { id: '41a', code: '41A', title: 'Detalle de vínculo', component: LinkedNeighborhoodsPage, props: { initialModal: 'detail' } },
  { id: '41b', code: '41B', title: 'Solicitud pendiente', component: LinkedNeighborhoodsPage, props: { initialModal: 'pending' } },
  { id: '41c', code: '41C', title: 'Confirmar cancelación', component: LinkedNeighborhoodsPage, props: { initialModal: 'cancel' } },
  { id: '42', code: '42', title: 'Solicitar vinculación', component: LinkedNeighborhoodsPage, props: { initialModal: 'request' } },
  { id: '42a', code: '42A', title: 'Confirmar solicitud', component: LinkedNeighborhoodsPage, props: { initialModal: 'confirm-request' } },
  { id: '43', code: '43', title: 'Revisar vinculación', component: LinkedNeighborhoodsPage, props: { initialModal: 'review' } },
  { id: '43a', code: '43A', title: 'Confirmar aprobación', component: LinkedNeighborhoodsPage, props: { initialModal: 'approve' } },
  { id: '43b', code: '43B', title: 'Confirmar rechazo', component: LinkedNeighborhoodsPage, props: { initialModal: 'reject' } },
  { id: '44', code: '44', title: 'Compartir alerta', component: LinkedNeighborhoodsPage, props: { initialModal: 'share' } },
  { id: '44a', code: '44A', title: 'Confirmar envío', component: LinkedNeighborhoodsPage, props: { initialModal: 'confirm-share' } },
  { id: '45', code: '45', title: 'Mensajes entre presidencias', component: PresidencyMessagesPage },
  { id: '45a', code: '45A', title: 'Chat de solo lectura', component: PresidencyMessagesPage, props: { initialModal: 'readonly' } },
  { id: '46', code: '46', title: 'Estadísticas interbarriales', component: InterNeighborhoodStatsPage },
  { id: 'est', code: 'EST', title: 'Notificaciones y errores', component: NotificationCatalogPage },
];

export default function Module() {
  return (
    <>
      <ModuleOverview module={module} />
      <ScreenViewer screens={screens} />
    </>
  );
}
