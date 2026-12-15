import { useMemo, useState } from 'react';

import { Button } from '../../../shared/components/Button.jsx';
import { Empty } from '../../../shared/components/Feedback.jsx';
import AdminModal from '../components/AdminModal.jsx';
import SelectField from '../components/SelectField.jsx';
import { contactServices } from '../data/mockInstitutionalContacts.js';
import {
  contactCounts,
  filterContacts,
  pageOf,
  visibilityLabel,
} from '../data/adminRules.js';

const emptyFilters = {
  query: '',
  service: 'Todos',
  review: 'Todas',
  visibility: 'Todas',
  priority: 'Todas',
};

function badgeClass(visibility) {
  if (visibility === 'publico') return 'bg-primary-soft text-primary';
  if (visibility === 'oculto') return 'bg-neutral-soft text-muted';
  return 'bg-warning-soft text-warning';
}

export default function InstitutionalContactsPage({
  contacts,
  onCreate,
  onEdit,
}) {
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [source, setSource] = useState(null);
  const counts = contactCounts(contacts);
  const filtered = useMemo(() => filterContacts(contacts, filters), [contacts, filters]);
  const current = pageOf(filtered, page);

  function updateFilters(partial) {
    setFilters((value) => ({ ...value, ...partial }));
    setPage(1);
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="mb-2">Contactos institucionales</h1>
        <p className="m-0 text-muted">Busca una institución y revisa su canal oficial.</p>
      </header>

      <Button onClick={onCreate}>Agregar contacto</Button>

      <section className="mt-4 rounded-xl border border-line bg-surface p-6">
        <h2>Buscar y filtrar</h2>
        <div className="grid gap-x-6 md:grid-cols-2">
          <div className="mb-4 grid gap-2">
            <label htmlFor="contact-query" className="font-semibold">Buscar institución</label>
            <input
              id="contact-query"
              className="min-h-12 rounded-lg border border-field px-3"
              placeholder="Escribe el nombre"
              value={filters.query}
              onChange={(event) => updateFilters({ query: event.target.value })}
            />
          </div>
          <SelectField
            id="filter-service"
            label="Servicio"
            value={filters.service}
            options={['Todos', ...contactServices]}
            onChange={(service) => updateFilters({ service })}
          />
          <SelectField
            id="filter-review"
            label="Revisión"
            value={filters.review}
            options={['Todas', 'Revisado', 'Sin revisar']}
            onChange={(review) => updateFilters({ review })}
          />
          <SelectField
            id="filter-visibility"
            label="Visibilidad"
            value={filters.visibility}
            options={['Todas', 'Público', 'Borrador', 'Oculto']}
            onChange={(visibility) => updateFilters({ visibility })}
          />
          <div className="md:col-span-2">
            <SelectField
              id="filter-priority"
              label="Prioridad"
              value={filters.priority}
              options={['Todas', 'Baja', 'Normal', 'Alta']}
              onChange={(priority) => updateFilters({ priority })}
            />
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-xl border border-line bg-surface p-6">
        <h2>Directorio institucional</h2>
        <p className="text-sm text-muted">
          {current.from}–{current.to} de {current.total} · {counts.public} público · {counts.drafts} borradores · {counts.hidden} oculto
        </p>

        {current.items.length === 0 ? (
          <Empty title="Sin coincidencias">
            <p>Prueba con otro nombre o limpia un filtro.</p>
          </Empty>
        ) : current.items.map((contact) => (
          <article key={contact.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-4">
            <div>
              <strong>{contact.name}</strong>
              <p className="m-0 text-sm text-muted">{contact.detail}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`rounded-full px-2.5 py-1 text-sm ${badgeClass(contact.visibility)}`}>
                {visibilityLabel(contact.visibility)}
              </span>
              {contact.visibility === 'publico' ? (
                <Button variant="secondary" onClick={() => setSource(contact)}>Ver fuente</Button>
              ) : (
                <Button variant="secondary" onClick={() => onEdit(contact.id)}>Editar</Button>
              )}
            </div>
          </article>
        ))}

        <div className="mt-4 flex gap-3">
          <Button variant="secondary" disabled={current.page === 1} onClick={() => setPage((value) => value - 1)}>Anterior</Button>
          <Button variant="secondary" disabled={current.page === current.pages} onClick={() => setPage((value) => value + 1)}>Siguiente</Button>
        </div>
      </section>

      <AdminModal
        open={source !== null}
        title="Fuente oficial"
        description={source ? `${source.name}: ${source.source}. Esta ficha no abre un expediente ni publica datos de personas.` : ''}
        onClose={() => setSource(null)}
      >
        <Button variant="secondary" onClick={() => setSource(null)}>Cerrar</Button>
      </AdminModal>
    </div>
  );
}
