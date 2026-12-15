import { Link2, Megaphone, MessageSquare } from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { DataTable } from '../../../shared/components/DataTable.jsx';
import { ErrorMessage, Loading } from '../../../shared/components/Feedback.jsx';
import { KpiCard } from '../../../shared/components/KpiCard.jsx';
import { PageHeader } from '../../../shared/components/PageHeader.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { InterNeighborhoodChart } from '../components/InterNeighborhoodChart.jsx';
import { interStats, neighborhoodStats, totals, trendText } from '../data/mockInterStats.js';
import { stack } from '../ui.js';

const columns = [
  { key: 'name', header: 'Barrio', render: (row) => <strong>{row.name}</strong> },
  { key: 'alerts', header: 'Alertas compartidas', align: 'right' },
  { key: 'messages', header: 'Mensajes', align: 'right' },
  { key: 'lastActivity', header: 'Última actividad' },
];

// ADM-INT 46 · Estadísticas interbarriales. Solo datos agregados por barrio, sin personas.
export default function InterNeighborhoodStatsPage({ state = 'ready' }) {
  const toast = useToast();
  if (state === 'loading') return <Loading message="Calculando estadísticas…" />;
  if (state === 'error') return <ErrorMessage onRetry={() => toast.show({ title: 'Reintento simulado' })}>No se pudieron cargar las estadísticas.</ErrorMessage>;
  const empty = state === 'empty';

  return (
    <div className={stack}>
      <PageHeader code="ADM-INT 46" title="Estadísticas interbarriales" description="Resumen de la actividad con los barrios vinculados. Son datos agregados." />
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))]">
        <KpiCard label="Barrios vinculados" value={empty ? 0 : interStats.linkedNeighborhoods} icon={Link2} />
        <KpiCard label="Alertas compartidas" value={empty ? 0 : totals(interStats.sharedAlerts)} hint={empty ? undefined : trendText(interStats.sharedAlerts, 'alertas')} icon={Megaphone} tone="warning" />
        <KpiCard label="Mensajes entre presidencias" value={empty ? 0 : totals(interStats.messages)} hint={empty ? undefined : trendText(interStats.messages, 'mensajes')} icon={MessageSquare} />
      </div>
      <Card>{empty ? <p>Todavía no hay actividad para graficar.</p> : <InterNeighborhoodChart alerts={interStats.sharedAlerts} messages={interStats.messages} />}</Card>
      <Card>
        <h2>Actividad por barrio</h2>
        <DataTable caption="Actividad por barrio vinculado" columns={columns} rows={empty ? [] : neighborhoodStats} emptyTitle="Sin actividad por barrio" />
      </Card>
    </div>
  );
}
