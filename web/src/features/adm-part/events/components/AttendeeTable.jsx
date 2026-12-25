import { DataTable } from '../../../../shared/components/DataTable.jsx';

const columns = [
  { key: 'name', header: 'Nombre', render: (row) => <strong>{row.name}</strong> },
  { key: 'confirmedAt', header: 'Confirmación' },
];

// Solo personal autorizado. Los nombres son ficticios; no se muestran contactos ni domicilios.
export function AttendeeTable({ attendees, total, state = 'ready' }) {
  return (
    <div>
      <DataTable
        caption="Participantes confirmados"
        columns={columns}
        rows={state === 'empty' ? [] : attendees}
        state={state}
        emptyTitle="Aún no hay participantes"
        emptyMessage="Cuando los vecinos confirmen su asistencia aparecerán aquí."
      />
      {state === 'ready' && attendees.length > 0 && (
        <small className="mt-2 block">Mostrando {attendees.length} de {total} inscritos.</small>
      )}
    </div>
  );
}
