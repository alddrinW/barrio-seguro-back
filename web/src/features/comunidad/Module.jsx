import ModuleOverview from '../../shared/components/ModuleOverview.jsx';
import { ScreenViewer } from '../../shared/components/ScreenViewer.jsx';
import { modules } from '../../app/catalog.js';
import { communityScreens } from './screens.js';

const module = modules.find((item) => item.code === 'COMUNIDAD');

export default function Module() {
  return (
    <>
      <ModuleOverview module={module} />
      <ScreenViewer screens={communityScreens} />
    </>
  );
}
