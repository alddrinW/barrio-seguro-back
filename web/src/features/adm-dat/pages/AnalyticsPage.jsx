import { useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
import { DataTable } from '../../../shared/components/DataTable.jsx';
import { ErrorMessage, Loading } from '../../../shared/components/Feedback.jsx';
import { PageHeader } from '../../../shared/components/PageHeader.jsx';
import { StatusBadge } from '../../../shared/components/StatusBadge.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { AnalyticsFilters } from '../components/AnalyticsFilters.jsx';
import { AnalyticsIndicators } from '../components/AnalyticsIndicators.jsx';
import { StatisticsChart } from '../components/StatisticsChart.jsx';
import { ExportCsvModal } from '../modals/ExportCsvModal.jsx';
import { getSummary, hotspots } from '../data/mockAnalytics.js';
import { stack } from '../ui.js';

const hotspotColumns = [
  { key: 'zone', header: 'Zona', render: (row) => <strong>{row.zone}</strong> },
  { key: 'incidents', header: 'Reportes', align: 'right' },
  { key: 'level', header: 'Nivel', render: (row) => <StatusBadge status={row.level === 'alta' ? 'abierto' : row.level === 'media' ? 'en_proceso' : 'resuelto'} /> },
];

// ADM-DAT 10 · Estadísticas (+ 10A exportar CSV: `initialModal="export"`). Datos agregados y zonas aproximadas.
export default function AnalyticsPage({ state = 'ready', initialModal = null }) {
  const toast = useToast();
  const [filters, setFilters] = useState({ period: '30d', category: '', from: '', to: '' });
  const [exporting, setExporting] = useState(initialModal === 'export');

  if (state === 'loading') return <Loading message="Calculando estadísticas…" />;
  if (state === 'error') return <ErrorMessage onRetry={() => toast.show({ title: 'Reintento simulado' })}>No se pudieron cargar las estadísticas.</ErrorMessage>;
  const empty = state === 'empty';

  return (
    <div className={stack}>
      <PageHeader code="ADM-DAT 10" title="Estadísticas" description="Cómo va la seguridad del barrio. Los datos son agregados y las zonas, aproximadas."
        actions={<Button onClick={() => setExporting(true)}><Download size={18} aria-hidden="true" />Exportar</Button>} />
      <AnalyticsFilters value={filters} onChange={setFilters} />
      {empty ? <Card><h2>Sin datos para este periodo</h2><p>Cambia el periodo o la categoría para ver resultados.</p></Card> : (
        <>
          <AnalyticsIndicators summary={getSummary(filters)} />
          <Card><StatisticsChart period={filters.period} /></Card>
          <Card>
            <h2>Zonas con más reportes</h2>
            <p className="text-muted">Las zonas son aproximadas y no incluyen personas ni direcciones exactas.</p>
            <DataTable caption="Zonas con más reportes" columns={hotspotColumns} rows={hotspots} />
          </Card>
        </>
      )}
      <ExportCsvModal open={exporting} onClose={() => setExporting(false)} initialPeriod={filters.period} />
    </div>
  );
}
