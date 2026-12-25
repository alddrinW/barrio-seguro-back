import { useMemo, useState } from 'react';
import { nextSort, paginate, sortRows } from './table.js';

// Estado de tabla en el cliente (datos ficticios): orden + página. Fase 2: se reemplaza por la consulta al backend.
export function useTableState(rows, { pageSize = 10, initialSort = null, getValue } = {}) {
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);

  const { items, meta } = useMemo(() => {
    const sorted = sortRows(rows, sort?.key, sort?.direction, getValue);
    return paginate(sorted, page, pageSize);
  }, [rows, sort, page, pageSize, getValue]);

  return {
    items,
    meta,
    sort,
    onSortChange: (key) => { setSort((current) => nextSort(current, key)); setPage(1); },
    onPageChange: setPage,
    reset: () => setPage(1),
  };
}
