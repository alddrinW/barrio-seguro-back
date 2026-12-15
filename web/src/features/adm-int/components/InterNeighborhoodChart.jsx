import { LineChart } from '../../../shared/components/LineChart.jsx';
import { chartSummary, periodLabels } from '../data/mockInterStats.js';

// Gráfico encapsulado: si se autoriza una librería de gráficos, solo se cambia este archivo.
export function InterNeighborhoodChart({ alerts, messages }) {
  return (
    <LineChart
      title="Actividad interbarrial por mes"
      labels={periodLabels}
      series={[{ name: 'Alertas compartidas', values: alerts }, { name: 'Mensajes entre presidencias', values: messages.map((value) => Math.round(value / 4)) }]}
      summary={`${chartSummary(periodLabels, alerts, 'Alertas compartidas')} Los mensajes se muestran divididos entre 4 para compartir escala.`}
    />
  );
}
