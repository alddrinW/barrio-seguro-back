import { lazy } from 'react';
import ModuleOverview from '../../shared/components/ModuleOverview.jsx';
import { ScreenViewer } from '../../shared/components/ScreenViewer.jsx';
import { modules } from '../../app/catalog.js';

const module = modules.find((item) => item.code === 'ADM-TERR');

const PublicPointsPage = lazy(() => import('./pages/PublicPointsPage.jsx'));
const EditPublicPointPage = lazy(() => import('./pages/EditPublicPointPage.jsx'));
const FamilyCensusPage = lazy(() => import('./pages/FamilyCensusPage.jsx'));
const FamilyDetailPage = lazy(() => import('./pages/FamilyDetailPage.jsx'));
const SectorCapacityPage = lazy(() => import('./pages/SectorCapacityPage.jsx'));
const CatalogManagementPage = lazy(() => import('./pages/CatalogManagementPage.jsx'));

// Cada entrada abre una pantalla o un estado (modal) con datos ficticios. Ver README.md.
const screens = [
  { id: '06', code: '06', title: 'Puntos públicos', component: PublicPointsPage, props: { editHref: '?pantalla=07' } },
  { id: '06a', code: '06A', title: 'Filtros de puntos', component: PublicPointsPage, props: { initialModal: 'filters' } },
  { id: '07', code: '07', title: 'Editar punto', component: EditPublicPointPage },
  { id: '07a', code: '07A', title: 'Confirmar desactivación', component: EditPublicPointPage, props: { initialModal: 'deactivate' } },
  { id: '07b', code: '07B', title: 'Historial de verificación', component: EditPublicPointPage, props: { initialModal: 'history' } },
  { id: '11', code: '11', title: 'Censo familiar', component: FamilyCensusPage, props: { detailHref: '?pantalla=12' } },
  { id: '11a', code: '11A', title: 'Registrar familia', component: FamilyCensusPage, props: { initialModal: 'register' } },
  { id: '12', code: '12', title: 'Ficha familiar', component: FamilyDetailPage },
  { id: '12a', code: '12A', title: 'Editar residente', component: FamilyDetailPage, props: { initialModal: 'edit' } },
  { id: '12b', code: '12B', title: 'Confirmar baja', component: FamilyDetailPage, props: { initialModal: 'remove' } },
  { id: '13', code: '13', title: 'Sectores y capacidad', component: SectorCapacityPage },
  { id: '13a', code: '13A', title: 'Confirmar capacidad', component: SectorCapacityPage, props: { initialModal: 'confirm' } },
  { id: '31', code: '31', title: 'Catálogos', component: CatalogManagementPage },
  { id: '31a', code: '31A', title: 'Editar elemento', component: CatalogManagementPage, props: { initialModal: 'edit' } },
  { id: '31b', code: '31B', title: 'Confirmar desactivación', component: CatalogManagementPage, props: { initialModal: 'deactivate' } },
  { id: '31c', code: '31C', title: 'Referencia de catálogos', component: CatalogManagementPage, props: { initialModal: 'reference' } },
];

export default function Module() {
  return (
    <>
      <ModuleOverview module={module} />
      <ScreenViewer screens={screens} />
    </>
  );
}
