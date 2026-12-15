import { Building2, FileText, Home, ShieldCheck } from 'lucide-react';
import { DataTable } from '../../../shared/components/DataTable.jsx';
import { ErrorMessage, Loading } from '../../../shared/components/Feedback.jsx';
import { KpiCard } from '../../../shared/components/KpiCard.jsx';
import { PageHeader } from '../../../shared/components/PageHeader.jsx';
import { StatusBadge } from '../../../shared/components/StatusBadge.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { globalTotals, sectorOverview } from '../data/mockAnalytics.js';
import { kpiGrid, stack } from '../ui.js';

const columns = [
  { key: 'name', header: 'Sector', render: (row) => <strong>{row.name}</strong> },
  { key: 'families', header: 'Familias', align: 'right' },
  { key: 'incidents', header: 'Reportes', align: 'right' },
  { key: 'status', header: 'Estado', render: (row) => <StatusBadge status={row.status} /> },
];

// ADM-DAT 23 · Resumen de Superadmin: vista global de todos los sectores (solo Superadmin).
export default function SuperadminDashboardPage({ state = 'ready' }) {
  const toast = useToast();
  if (state === 'loading') return <Loading message="Cargando el resumen global…" />;
  if (state === 'error') return <ErrorMessage onRetry={() => toast.show({ title: 'Reintento simulado' })}>No se pudo cargar el resumen global.</ErrorMessage>;
  const rows = state === 'empty' ? [] : sectorOverview;
  const totals = globalTotals(rows);
  return (
    <div className={stack}>
      <PageHeader code="ADM-DAT 23" title="Resumen global" description="Estado de todos los sectores. Visible solo para la Superadministración." />
      <div className={kpiGrid}>
        <KpiCard label="Sectores" value={totals.sectors} hint={`${totals.active} activos`} icon={Building2} />
        <KpiCard label="Familias" value={totals.families} icon={Home} />
        <KpiCard label="Reportes" value={totals.incidents} icon={FileText} tone="warning" />
        <KpiCard label="Sectores activos" value={totals.active} icon={ShieldCheck} tone="success" />
      </div>
      <DataTable caption="Resumen por sector" columns={columns} rows={rows} emptyTitle="Aún no hay sectores registrados" />
    </div>
  );
}
