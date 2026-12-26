import { lazy } from 'react';

const GroupsPage = lazy(() => import('./pages/GroupsPage.jsx'));
const NoticesPage = lazy(() => import('./pages/NoticesPage.jsx'));
const PollsPage = lazy(() => import('./pages/PollsPage.jsx'));
const PollResultsPage = lazy(() => import('./pages/PollResultsPage.jsx'));
const CreateInfrastructureRequestPage = lazy(() => import('./pages/CreateInfrastructureRequestPage.jsx'));
const InfrastructureDetailPage = lazy(() => import('./pages/InfrastructureDetailPage.jsx'));
const MyRequestsPage = lazy(() => import('./pages/MyRequestsPage.jsx'));

// Pantallas de COMUNIDAD para el ScreenViewer del Module.jsx.
// Los ids son los de la referencia; los enlaces entre pantallas usan ?pantalla=<id>.
export const communityScreens = [
  { id: '41', code: '41', title: 'Grupos comunitarios', component: GroupsPage },
  { id: '41a', code: '41A', title: 'Detalle de grupo', component: GroupsPage, props: { initialGroupId: 'seguridad' } },
  { id: '42', code: '42', title: 'Anuncios del barrio', component: NoticesPage },
  { id: '43', code: '43', title: 'Votaciones disponibles', component: PollsPage },
  { id: '44', code: '44', title: 'Emitir voto', component: PollsPage, props: { initialStep: 'vote' } },
  { id: '44a', code: '44A', title: 'Confirmar voto', component: PollsPage, props: { initialStep: 'confirm' } },
  { id: '44b', code: '44B', title: 'Comprobante de voto', component: PollsPage, props: { initialStep: 'receipt' } },
  { id: '45', code: '45', title: 'Resultados de votaciones', component: PollResultsPage },
  { id: '46', code: '46', title: 'Crear solicitud de obra', component: CreateInfrastructureRequestPage },
  { id: '46a', code: '46A', title: 'Revisar solicitud', component: CreateInfrastructureRequestPage, props: { initialModal: 'review' } },
  { id: '47', code: '47', title: 'Detalle y apoyo', component: InfrastructureDetailPage },
  { id: '47a', code: '47A', title: 'Confirmar apoyo', component: InfrastructureDetailPage, props: { initialModal: 'support' } },
  { id: '47b', code: '47B', title: 'Apoyo registrado', component: InfrastructureDetailPage, props: { initialSupported: true } },
  { id: 'sol', code: 'SOL', title: 'Mis solicitudes', component: MyRequestsPage },
  { id: 'sol-a', code: 'SOL-A', title: 'Todas las solicitudes', component: MyRequestsPage, props: { initialScope: 'all' } },
];
