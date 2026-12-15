import { ChevronLeft, ChevronRight } from 'lucide-react';
import { pageWindow, visibleRange } from '../lib/table.js';
import { cn } from '../lib/cn.js';

const pageButton = 'inline-flex size-11 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface disabled:cursor-not-allowed disabled:opacity-55';

// meta tiene la misma forma que la respuesta del backend: { total, page, limit, totalPages }.
export function Pagination({ meta, onPageChange, label = 'Paginación' }) {
  const { from, to } = visibleRange(meta);
  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-between gap-3 pt-3">
      <p className="text-sm text-muted" aria-live="polite">
        {meta.total ? `Mostrando ${from}–${to} de ${meta.total}` : 'Sin resultados'}
      </p>
      {meta.totalPages > 1 && (
        <ul className="m-0 flex list-none items-center gap-1 p-0">
          <li>
            <button type="button" aria-label="Página anterior" disabled={meta.page <= 1} onClick={() => onPageChange(meta.page - 1)} className={pageButton}>
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
          </li>
          {pageWindow(meta.page, meta.totalPages).map((number) => (
            <li key={number}>
              <button
                type="button"
                aria-label={`Página ${number}`}
                aria-current={number === meta.page ? 'page' : undefined}
                onClick={() => onPageChange(number)}
                className={cn(pageButton, number === meta.page && 'border-primary bg-primary text-white')}
              >
                {number}
              </button>
            </li>
          ))}
          <li>
            <button type="button" aria-label="Página siguiente" disabled={meta.page >= meta.totalPages} onClick={() => onPageChange(meta.page + 1)} className={pageButton}>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </li>
        </ul>
      )}
    </nav>
  );
}
