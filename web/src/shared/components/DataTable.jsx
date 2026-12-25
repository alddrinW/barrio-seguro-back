import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { Empty, ErrorMessage, Loading } from './Feedback.jsx';
import { Pagination } from './Pagination.jsx';
import { cn } from '../lib/cn.js';

// columns: [{ key, header, sortable?, align?: 'left'|'right', render?(row), className? }]
// state: 'ready' | 'loading' | 'empty' | 'error'. Si hay `meta` y `onPageChange` muestra la paginación.
export function DataTable({
  columns, rows, rowKey = 'id', caption, state = 'ready', sort, onSortChange,
  meta, onPageChange, emptyTitle, emptyMessage, errorMessage = 'No se pudo cargar la información.', onRetry, rowClassName,
}) {
  if (state === 'loading') return <Loading message="Cargando datos…" />;
  if (state === 'error') return <ErrorMessage onRetry={onRetry}>{errorMessage}</ErrorMessage>;
  if (state === 'empty' || rows.length === 0) {
    return <Empty title={emptyTitle || 'No hay resultados'}>{emptyMessage && <p>{emptyMessage}</p>}</Empty>;
  }

  const ariaSort = (column) => {
    if (!column.sortable) return undefined;
    if (sort?.key !== column.key) return 'none';
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  };

  return (
    <div>
      <div role="region" aria-label={caption ? `Tabla: ${caption}` : 'Tabla'} tabIndex={0} className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[40rem] border-collapse bg-surface text-left">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="bg-canvas">
            <tr>
              {columns.map((column) => {
                const SortIcon = sort?.key !== column.key ? ChevronsUpDown : sort.direction === 'asc' ? ArrowUp : ArrowDown;
                return (
                  <th key={column.key} scope="col" aria-sort={ariaSort(column)} className={cn('border-b border-line px-3 py-2.5 font-semibold', column.align === 'right' && 'text-right')}>
                    {column.sortable ? (
                      <button type="button" onClick={() => onSortChange?.(column.key)} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 bg-transparent p-0 font-semibold text-ink">
                        {column.header}
                        <SortIcon size={14} aria-hidden="true" />
                      </button>
                    ) : column.header}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[rowKey]} className={cn('border-b border-line last:border-b-0', rowClassName?.(row))}>
                {columns.map((column) => (
                  <td key={column.key} className={cn('px-3 py-2.5 align-middle', column.align === 'right' && 'text-right', column.className)}>
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {meta && onPageChange && <Pagination meta={meta} onPageChange={onPageChange} />}
    </div>
  );
}
