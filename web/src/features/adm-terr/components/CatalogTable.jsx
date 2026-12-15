import { Info, Pencil } from 'lucide-react';
import { DataTable } from '../../../shared/components/DataTable.jsx';
import { IconButton } from '../../../shared/components/IconButton.jsx';
import { StatusBadge } from '../../../shared/components/StatusBadge.jsx';
import { Switch } from '../../../shared/components/Switch.jsx';

// onToggle(item) pide confirmar al desactivar; al activar es inmediato.
export function CatalogTable({ items, caption, state = 'ready', onEdit, onToggle, onReference, onRetry }) {
  const columns = [
    { key: 'name', header: 'Nombre', render: (row) => <><strong>{row.name}</strong><small className="block text-muted">{row.description}</small></> },
    { key: 'status', header: 'Estado', render: (row) => <StatusBadge status={row.active ? 'activo' : 'inactivo'} /> },
    { key: 'active', header: 'Activo', render: (row) => <Switch label={`Activo: ${row.name}`} checked={row.active} onChange={() => onToggle?.(row)} className="[&_label]:sr-only" /> },
    { key: 'actions', header: 'Acciones', render: (row) => (
      <span className="flex gap-1">
        <IconButton label={`Editar ${row.name}`} icon={Pencil} onClick={() => onEdit?.(row)} />
        <IconButton label={`Ver dónde se usa ${row.name}`} icon={Info} onClick={() => onReference?.(row)} />
      </span>
    ) },
  ];
  return <DataTable caption={caption} columns={columns} rows={items} state={state === 'ready' && items.length === 0 ? 'empty' : state} emptyTitle="Este catálogo no tiene elementos" onRetry={onRetry} />;
}
