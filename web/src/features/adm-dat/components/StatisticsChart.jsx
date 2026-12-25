import { BarChart } from '../../../shared/components/BarChart.jsx';
import { LineChart } from '../../../shared/components/LineChart.jsx';
import { categoryBreakdown, chartSummary, monthlySeries, periodLabels } from '../data/mockAnalytics.js';

// Gráficos encapsulados: si se autoriza una librería, solo se cambia este archivo.
export function StatisticsChart({ period }) {
  const breakdown = categoryBreakdown(period);
  const top = breakdown.reduce((best, item) => (item.value > best.value ? item : best), breakdown[0]);
  return (
    <div className="grid gap-8">
      <LineChart title="Reportes por mes" labels={periodLabels} series={monthlySeries} summary={chartSummary(periodLabels, monthlySeries[0].values, 'Reportes')} />
      <BarChart title="Reportes por categoría" unit="reportes" data={breakdown} summary={`La categoría con más reportes es ${top.label} (${top.value}).`} />
    </div>
  );
}
