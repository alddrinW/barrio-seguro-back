import { CheckCircle2, Clock, FileText, Timer } from 'lucide-react';
import { KpiCard } from '../../../shared/components/KpiCard.jsx';
import { kpiGrid } from '../ui.js';

export function AnalyticsIndicators({ summary }) {
  return (
    <div className={kpiGrid}>
      <KpiCard label="Reportes" value={summary.total} icon={FileText} />
      <KpiCard label="Atendidos" value={summary.resolved} hint={`${summary.resolutionRate} % del total`} icon={CheckCircle2} tone="success" />
      <KpiCard label="Por atender" value={summary.pending} icon={Clock} tone="warning" />
      <KpiCard label="Respuesta promedio" value={`${summary.avgResponseMin} min`} icon={Timer} />
    </div>
  );
}
