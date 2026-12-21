import { useState } from 'react';
import { Search } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { reportesPorValidar } from '../data/mockAvisos.js';

export default function ReportValidationPage() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const reports = reportesPorValidar.filter((report) =>
    !query.trim() || `${report.title} ${report.sector}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="grid gap-6">
      <Card>
        <h2>Reportes por validar</h2>
        <p className="text-muted">Prioriza reportes comunitarios antes de convertirlos en avisos públicos.</p>
        <label className="relative mt-4 block max-w-[520px]">
          <span className="sr-only">Buscar reportes</span>
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={20} aria-hidden="true" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por reporte o sector" className="min-h-12 w-full rounded-lg border border-field bg-surface py-3 pr-4 pl-12" />
        </label>
      </Card>

      <div className="grid grid-cols-2 gap-6 max-[900px]:grid-cols-1">
        <Card className="p-0 overflow-hidden">
          <table className="w-full border-collapse">
            <thead><tr className="border-b border-line bg-canvas text-left"><th className="px-5 py-4">Reporte</th><th className="px-5 py-4">Estado</th></tr></thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report.id} className="border-b border-line last:border-b-0">
                  <td className="px-5 py-4"><button type="button" className="block bg-transparent p-0 text-left text-primary" onClick={() => setSelected(report)}><strong className="block text-ink">{report.title}</strong><small>{report.id} · {report.sector} · {report.date}</small></button></td>
                  <td className="px-5 py-4"><Status tone={report.status === 'En revisión' ? 'neutral' : 'warning'}>{report.status}</Status></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card>
          {selected ? (
            <>
              <small>{selected.id}</small>
              <h2 className="mt-1">{selected.title}</h2>
              <p className="text-muted">{selected.sector} · Recibido {selected.date}</p>
              <p>El reporte fue enviado por un {selected.reporter.toLowerCase()} y requiere revisión antes de publicarse.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <button type="button" className={buttonStyles('primary', 'w-full')} onClick={() => setSelected({ ...selected, status: 'Validado' })}>Validar reporte</button>
                <button type="button" className={buttonStyles('secondary', 'w-full')} onClick={() => setSelected(null)}>Cerrar</button>
              </div>
            </>
          ) : (
            <>
              <h2>Detalle del reporte</h2>
              <p className="text-muted">Selecciona un reporte para revisar la información disponible.</p>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
