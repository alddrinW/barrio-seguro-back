import { useState } from 'react';

import { Button } from '../../../shared/components/Button.jsx';
import { Empty } from '../../../shared/components/Feedback.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import SelectField from '../components/SelectField.jsx';
import WatchRequestTable from '../components/WatchRequestTable.jsx';
import { filterWatchRequests, pageOf, watchSummary } from '../data/adminRules.js';

const initialFilters = {
  code: '',
  status: 'Todos',
  owner: 'Coordinación autorizada',
};

export default function WatchRequestsPage({ requests, onAssign, onOpen }) {
  const [form, setForm] = useState(initialFilters);
  const [applied, setApplied] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const summary = watchSummary(requests);
  const filtered = filterWatchRequests(requests, applied);
  const current = pageOf(filtered, page, 4);

  return (
    <div>
      <header className="mb-6">
        <h1 className="mb-2">Vigilancia de casas vacías</h1>
        <p className="m-0 text-muted">Revisa únicamente solicitudes con acceso autorizado.</p>
      </header>

      <section className="rounded-xl border border-line bg-surface p-6">
        <h2>Buscar y filtrar</h2>
        <div className="grid gap-x-6 md:grid-cols-2">
          <Field
            id="watch-code"
            label="Código de solicitud"
            placeholder="Busca por código"
            value={form.code}
            onChange={(event) => setForm((value) => ({ ...value, code: event.target.value }))}
          />
          <SelectField
            id="watch-status"
            label="Estado"
            value={form.status}
            options={['Todos', 'Pendiente', 'Activa', 'Finalizada', 'Rechazada']}
            onChange={(status) => setForm((value) => ({ ...value, status }))}
          />
          <div className="md:col-span-2">
            <SelectField
              id="watch-owner"
              label="Responsable"
              value={form.owner}
              options={['Coordinación autorizada', 'POL-001', 'POL-002', 'Sin asignar']}
              onChange={(owner) => setForm((value) => ({ ...value, owner }))}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => { setApplied(form); setPage(1); }}>Aplicar filtros</Button>
          <Button variant="secondary" onClick={() => { setForm(initialFilters); setApplied(initialFilters); setPage(1); }}>Limpiar filtros</Button>
        </div>
      </section>

      <section className="mt-4 rounded-xl border border-line bg-surface p-6">
        <h2>Solicitudes autorizadas</h2>
        <p className="text-sm text-muted">
          {summary.active} activas · {summary.pending} por asignar · {summary.finished} finalizada · {current.from}–{current.to} de {summary.total}
        </p>
        {current.items.length === 0 ? (
          <Empty title="Sin solicitudes">
            <p>No hay coincidencias con esos filtros de ejemplo.</p>
          </Empty>
        ) : (
          <WatchRequestTable requests={current.items} onAssign={onAssign} onOpen={onOpen} />
        )}
        <div className="mt-4 flex gap-3">
          <Button variant="secondary" disabled={current.page === 1} onClick={() => setPage((value) => value - 1)}>Anterior</Button>
          <Button variant="secondary" disabled={current.page === current.pages} onClick={() => setPage((value) => value + 1)}>Siguiente</Button>
        </div>
      </section>
    </div>
  );
}
