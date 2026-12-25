import { Eye } from 'lucide-react';
import { Link } from 'react-router';
import { DataTable } from '../../../shared/components/DataTable.jsx';
import { StatusBadge } from '../../../shared/components/StatusBadge.jsx';
import { useTableState } from '../../../shared/lib/useTableState.js';

// Listado sin dirección exacta ni cédula (PRIVACY.md): solo manzana y totales.
export function FamilyTable({ families, state = 'ready', detailHref = '?pantalla=12', onRetry }) {
  const table = useTableState(families, { pageSize: 8 });
  const columns = [
    { key: 'name', header: 'Familia', sortable: true, render: (row) => <strong>{row.name}</strong> },
    { key: 'block', header: 'Manzana', sortable: true },
    { key: 'members', header: 'Integrantes', sortable: true, align: 'right', render: (row) => <>{row.members}{row.hasMinors && <small className="ml-2 text-muted">con menores</small>}</> },
    { key: 'status', header: 'Estado', sortable: true, render: (row) => <StatusBadge status={row.status} /> },
    { key: 'registeredAt', header: 'Registro' },
    { key: 'actions', header: 'Ficha', render: (row) => (
      <Link to={detailHref} aria-label={`Ver ficha de ${row.name}`} title="Ver ficha" className="inline-flex size-11 items-center justify-center rounded-lg text-muted hover:bg-canvas">
        <Eye size={20} aria-hidden="true" />
      </Link>
    ) },
  ];
  return (
    <DataTable
      caption="Familias censadas del sector"
      columns={columns}
      rows={table.items}
      state={state === 'ready' && families.length === 0 ? 'empty' : state}
      sort={table.sort}
      onSortChange={table.onSortChange}
      meta={table.meta}
      onPageChange={table.onPageChange}
      emptyTitle="No hay familias para mostrar"
      emptyMessage="Cambia la búsqueda o registra la primera familia."
      onRetry={onRetry}
    />
  );
}
