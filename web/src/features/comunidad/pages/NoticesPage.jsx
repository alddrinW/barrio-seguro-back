import { CommunityTabs } from '../components/CommunityTabs.jsx';
import { ListState } from '../components/ListState.jsx';
import { NoticeCard } from '../components/NoticeCard.jsx';
import { mockNotices } from '../data/mockNotices.js';
import { page } from '../ui.js';

// COMUNIDAD 42 · Anuncios del barrio. Solo lectura.
export default function NoticesPage({ state = 'ready' }) {
  const notices = state === 'ready' ? mockNotices : [];

  return (
    <section className={page} aria-labelledby="comunidad-notices-heading">
      <h1 id="comunidad-notices-heading" className="m-0">Anuncios del barrio</h1>

      <CommunityTabs active="anuncios" />

      {notices.length > 0 ? (
        <ul className="m-0 grid list-none gap-4 p-0">
          {notices.map((notice) => (
            <li key={notice.id}>
              <NoticeCard notice={notice} />
            </li>
          ))}
        </ul>
      ) : (
        <ListState
          state={state === 'ready' ? 'empty' : state}
          loadingText="Cargando anuncios…"
          errorText="No pudimos cargar los anuncios. Intenta de nuevo."
          emptyText="Aún no hay anuncios del barrio."
        />
      )}

      <p className="m-0 text-sm text-muted">Datos de demostración. No se publican anuncios reales.</p>
    </section>
  );
}
