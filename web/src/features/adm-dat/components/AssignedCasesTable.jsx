import { Send } from 'lucide-react';
import { DataTable } from '../../../shared/components/DataTable.jsx';
import { IconButton } from '../../../shared/components/IconButton.jsx';
import { StatusBadge, UrgencyBadge } from '../../../shared/components/StatusBadge.jsx';
import { categoryLabel } from '../data/mockAnalytics.js';

// Solo casos asignados: ubicación aproximada y sin datos del denunciante.
export function AssignedCasesTable({ cases, state = 'ready', onRespond, onRetry }) {
  const columns = [
    { key: 'docket', header: 'Expediente', render: (row) => <strong>{row.docket}</strong> },
    { key: 'category', header: 'Tipo', render: (row) => categoryLabel(row.category) },
    { key: 'urgency', header: 'Urgencia', render: (row) => <UrgencyBadge level={row.urgency} /> },
    { key: 'status', header: 'Estado', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'zone', header: 'Zona' },
    { key: 'reportedAt', header: 'Reportado' },
    { key: 'actions', header: 'Respuesta', render: (row) => (
      <IconButton label={`Responder el caso ${row.docket}`} icon={Send} variant="soft" onClick={() => onRespond(row)} disabled={row.status === 'resuelto' || row.status === 'cerrado'} />
    ) },
  ];
  return <DataTable caption="Casos asignados" columns={columns} rows={cases} state={state === 'ready' && cases.length === 0 ? 'empty' : state} emptyTitle="No hay casos con estos filtros" emptyMessage="Cambia los filtros para ver otros casos asignados." onRetry={onRetry} rowClassName={(row) => (row.urgency === 'critica' ? 'bg-danger-soft' : undefined)} />;
}
