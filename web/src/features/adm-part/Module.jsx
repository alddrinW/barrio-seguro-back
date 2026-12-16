import ModuleOverview from '../../shared/components/ModuleOverview.jsx';
import { modules } from '../../app/catalog.js';
const module = modules.find((item) => item.code === 'ADM-PART');

export default function Module() {
  return <ModuleOverview module={module} />;
}
