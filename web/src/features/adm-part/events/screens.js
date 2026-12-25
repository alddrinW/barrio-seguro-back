import { lazy } from 'react';

const AdminEventsPage = lazy(() => import('./pages/AdminEventsPage.jsx'));
const CreateEventPage = lazy(() => import('./pages/CreateEventPage.jsx'));
const ManageEventPage = lazy(() => import('./pages/ManageEventPage.jsx'));

// Pantallas de ADM-PART eventos para el ScreenViewer. El Module.jsx de ADM-PART
// (coordinado por Mateo) las agrega con: screens={[...eventScreens, ...otras]}.
// Los ids son los de la referencia; los enlaces entre pantallas usan ?pantalla=<id>.
export const eventScreens = [
  { id: '16', code: '16', title: 'Eventos comunitarios', component: AdminEventsPage },
  { id: '16a', code: '16A', title: 'Calendario administrativo', component: AdminEventsPage, props: { initialView: 'calendar' } },
  { id: '17', code: '17', title: 'Crear evento', component: CreateEventPage },
  { id: '17a', code: '17A', title: 'Seleccionar ubicación', component: CreateEventPage, props: { initialModal: 'location' } },
  { id: '17b', code: '17B', title: 'Revisar publicación', component: CreateEventPage, props: { initialModal: 'review' } },
  { id: '29', code: '29', title: 'Validaciones', component: CreateEventPage, props: { showValidation: true } },
  { id: '18', code: '18', title: 'Editar evento', component: CreateEventPage, props: { mode: 'edit' } },
  { id: '18a', code: '18A', title: 'Confirmar cambios', component: CreateEventPage, props: { mode: 'edit', initialModal: 'review' } },
  { id: '19', code: '19', title: 'Administrar evento', component: ManageEventPage },
  { id: '19a', code: '19A', title: 'Cambiar estado', component: ManageEventPage, props: { initialModal: 'status' } },
  { id: '19b', code: '19B', title: 'Cancelar evento', component: ManageEventPage, props: { initialModal: 'cancel' } },
];
