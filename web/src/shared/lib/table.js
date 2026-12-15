// Lógica pura de tablas: orden y paginación. Sin React, para poder probarla con node --test.

export const DEFAULT_PAGE_SIZE = 10;

// Misma forma que `meta` de los listados del backend: { total, page, limit, totalPages }.
export function paginate(rows, page = 1, limit = DEFAULT_PAGE_SIZE) {
  const safeLimit = Math.min(100, Math.max(1, Math.trunc(limit) || DEFAULT_PAGE_SIZE));
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(totalPages, Math.max(1, Math.trunc(page) || 1));
  const start = (safePage - 1) * safeLimit;
  return {
    items: rows.slice(start, start + safeLimit),
    meta: { total, page: safePage, limit: safeLimit, totalPages },
  };
}

function compareValues(a, b, factor) {
  // Los valores vacíos van siempre al final, sin importar la dirección.
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return factor * (a - b);
  return factor * String(a).localeCompare(String(b), 'es', { numeric: true, sensitivity: 'base' });
}

// Ordena sin modificar el arreglo original. `direction`: 'asc' | 'desc'. `getValue(row, key)` es opcional.
export function sortRows(rows, key, direction = 'asc', getValue = (row, k) => row[k]) {
  if (!key) return [...rows];
  const factor = direction === 'desc' ? -1 : 1;
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => compareValues(getValue(a.row, key), getValue(b.row, key), factor) || a.index - b.index)
    .map(({ row }) => row);
}

// Siguiente estado de orden al pulsar una columna: asc → desc → sin orden.
export function nextSort(current, key) {
  if (!current || current.key !== key) return { key, direction: 'asc' };
  if (current.direction === 'asc') return { key, direction: 'desc' };
  return null;
}

// Números de página a mostrar alrededor de la actual (ventana de `size`).
export function pageWindow(page, totalPages, size = 5) {
  const count = Math.min(size, totalPages);
  let start = Math.max(1, page - Math.floor(count / 2));
  if (start + count - 1 > totalPages) start = Math.max(1, totalPages - count + 1);
  return Array.from({ length: count }, (_, index) => start + index);
}

// Rango "desde–hasta" visible en la página actual (0–0 si no hay filas).
export function visibleRange(meta) {
  if (!meta.total) return { from: 0, to: 0 };
  const from = (meta.page - 1) * meta.limit + 1;
  return { from, to: Math.min(meta.total, from + meta.limit - 1) };
}
