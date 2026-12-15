
import { lazy, Suspense } from 'react';
import { Routes, Route, Link } from 'react-router';

import DevLayout from './DevLayout.jsx';
import Home from './Home.jsx';
import { Loading } from '../shared/components/Feedback.jsx';
import { Standalone } from '../shared/components/Standalone.jsx';

// Módulos existentes
const M0 = lazy(() => import('../features/acc/Module.jsx'));
const M1 = lazy(() => import('../features/mor-map/Module.jsx'));
const M2 = lazy(() => import('../features/mor-rep/Module.jsx'));
const M3 = lazy(() => import('../features/mor-cuid/Module.jsx'));
const M4 = lazy(() => import('../features/mor-part/Module.jsx'));
const M5 = lazy(() => import('../features/comunidad/Module.jsx'));
const M6 = lazy(() => import('../features/adm-seg/Module.jsx'));
const M7 = lazy(() => import('../features/adm-cuid/Module.jsx'));
const M8 = lazy(() => import('../features/adm-terr/Module.jsx'));
const M9 = lazy(() => import('../features/adm-int/Module.jsx'));
const M10 = lazy(() => import('../features/adm-part/Module.jsx'));
const M11 = lazy(() => import('../features/adm-dat/Module.jsx'));
const UiKitCatalog = lazy(() => import('./UiKitCatalog.jsx'));

// Vistas previas de los layouts
const ResidentLayoutPreview = lazy(() =>
  import('./layouts/ResidentLayoutPreview.jsx')
);

const AdminLayoutPreview = lazy(() =>
  import('./layouts/AdminLayoutPreview.jsx')
);

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>

        {/* Página principal */}
        <Route path="/" element={<Home />} />

        {/* Vista previa del morador */}
        {import.meta.env.DEV && (
          <Route
            path="/dev/preview/resident/:section?"
            element={<ResidentLayoutPreview />}
          />
        )}

        {/* Vista previa administrativa */}
        {import.meta.env.DEV && (
          <Route
            path="/dev/preview/admin/:role?/:section?"
            element={<AdminLayoutPreview />}
          />
        )}

        {/* Catálogo de desarrollo */}
        {import.meta.env.DEV && (
          <Route path="/dev" element={<DevLayout />}>
            <Route index element={<Home catalog />} />

            <Route path="acc" element={<M0 />} />
            <Route path="mor-map" element={<M1 />} />
            <Route path="mor-rep" element={<M2 />} />
            <Route path="mor-cuid" element={<M3 />} />
            <Route path="mor-part" element={<M4 />} />
            <Route path="comunidad" element={<M5 />} />
            <Route path="adm-seg" element={<M6 />} />
            <Route path="adm-cuid" element={<M7 />} />
            <Route path="adm-terr" element={<M8 />} />
            <Route path="adm-int" element={<M9 />} />
            <Route path="adm-part" element={<M10 />} />
            <Route path="adm-dat" element={<M11 />} />
            <Route path="ui-kit" element={<UiKitCatalog />} />
          </Route>
        )}

        {/* Página no encontrada */}
        <Route
          path="*"
          element={
            <Standalone>
              <h1>Página no disponible</h1>
              <Link to="/">Volver al inicio</Link>
            </Standalone>
          }
        />

      </Routes>
    </Suspense>
  );
}
