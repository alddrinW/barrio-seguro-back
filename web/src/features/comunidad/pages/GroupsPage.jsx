import { useState } from 'react';

import { SearchField } from '../../../shared/components/SearchField.jsx';
import { Select } from '../../../shared/components/Select.jsx';
import { CommunityTabs } from '../components/CommunityTabs.jsx';
import { GroupCard } from '../components/GroupCard.jsx';
import { ListState } from '../components/ListState.jsx';
import { GroupDetailModal } from '../modals/GroupDetailModal.jsx';
import {
  GROUP_CATEGORIES,
  filterGroups,
  getGroupById,
  mockGroups,
} from '../data/mockGroups.js';
import { page, toolbar } from '../ui.js';
import { useStartedState } from '../useStartedState.js';

// COMUNIDAD 41 · Grupos comunitarios y 41A · Detalle de grupo.
// `initialGroupId` abre el detalle de un grupo al cargar (41A).
export default function GroupsPage({ state = 'ready', initialGroupId = null }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [selectedId, setSelectedId] = useStartedState(initialGroupId);

  const groups = state === 'ready' ? filterGroups(mockGroups, { query, category }) : [];
  const selected = selectedId ? getGroupById(selectedId) : null;

  return (
    <section className={page} aria-labelledby="comunidad-groups-heading">
      <h1 id="comunidad-groups-heading" className="m-0">Grupos comunitarios</h1>

      <CommunityTabs active="grupos" />

      <div className={toolbar}>
        <SearchField
          className="min-w-64 flex-1"
          label="Buscar grupos"
          placeholder="Nombre o temática"
          value={query}
          onChange={setQuery}
        />
        <Select
          label="Categoría"
          placeholder="Todas"
          options={GROUP_CATEGORIES}
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="mb-0 w-56"
        />
      </div>

      {groups.length > 0 ? (
        <ul className="m-0 grid list-none grid-cols-3 gap-4 p-0 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
          {groups.map((group) => (
            <li key={group.id}>
              <GroupCard group={group} onOpen={setSelectedId} />
            </li>
          ))}
        </ul>
      ) : (
        <ListState
          state={state === 'ready' ? 'empty' : state}
          loadingText="Cargando grupos…"
          errorText="No pudimos cargar los grupos. Intenta de nuevo."
          emptyText="No hay grupos con estos filtros."
        />
      )}

      <GroupDetailModal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        group={selected}
      />
    </section>
  );
}
