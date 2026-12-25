import { History, Pencil } from 'lucide-react';
import { Link } from 'react-router';
import { DataTable } from '../../../shared/components/DataTable.jsx';
import { IconButton } from '../../../shared/components/IconButton.jsx';
import { StatusBadge } from '../../../shared/components/StatusBadge.jsx';
import { useTableState } from '../../../shared/lib/useTableState.js';
import { typeLabel } from '../data/mockPublicPoints.js';

const sortValue = (row, key) => (key === 'type' ? typeLabel(row.type) : row[key]);

export function PublicPointsTable({ points, state = 'ready', editHref = '?pantalla=07', onHistory, onRetry }) {
  const table = useTableState(points, { pageSize: 8, getValue: sortValue });
  const columns = [
    { key: 'name', header: 'Nombre', sortable: true, render: (row) => <strong>{row.name}</strong> },
    { key: 'type', header: 'Tipo', sortable: true, render: (row) => typeLabel(row.type) },
    { key: 'verification', header: 'Verificación', sortable: true, render: (row) => <StatusBadge status={row.verification} /> },
    { key: 'active', header: 'Estado', render: (row) => <StatusBadge status={row.active ? 'activo' : 'inactivo'} /> },
    {
      key: 'actions',
      header: 'Acciones',
      render: (row) => (
        <span className="flex gap-1">
          <IconButton label={`Ver historial de ${row.name}`} icon={History} onClick={() => onHistory?.(row)} />
          <Link to={editHref} aria-label={`Editar ${row.name}`} title="Editar" className="inline-flex size-11 items-center justify-center rounded-lg text-muted hover:bg-canvas">
            <Pencil size={20} aria-hidden="true" />
          </Link>
        </span>
      ),
    },
  ];
  return (
    <DataTable
      caption="Puntos públicos del sector"
      columns={columns}
      rows={table.items}
      state={state === 'ready' && points.length === 0 ? 'empty' : state}
      sort={table.sort}
      onSortChange={table.onSortChange}
      meta={table.meta}
      onPageChange={table.onPageChange}
      emptyTitle="No hay puntos con estos filtros"
      emptyMessage="Prueba quitando algún filtro o cambiando la búsqueda."
      onRetry={onRetry}
    />
  );
}
