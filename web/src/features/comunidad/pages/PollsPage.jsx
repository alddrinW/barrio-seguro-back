import { useMemo, useState } from 'react';

import { CommunityTabs } from '../components/CommunityTabs.jsx';
import { ListState } from '../components/ListState.jsx';
import { PollCard } from '../components/PollCard.jsx';
import { ConfirmVoteModal } from '../modals/ConfirmVoteModal.jsx';
import { VoteModal } from '../modals/VoteModal.jsx';
import { VoteReceiptModal } from '../modals/VoteReceiptModal.jsx';
import { getPollById, markVoted, mockPolls } from '../data/mockPolls.js';
import { page } from '../ui.js';
import { useStartedState } from '../useStartedState.js';

const DEMO_POLL_ID = 'poll-4';
const DEMO_CHOICE = 'iluminacion';

// COMUNIDAD 43 · Votaciones disponibles y el flujo de voto:
// 44 emitir, 44A confirmar y 44B comprobante.
// `initialStep`: 'vote' | 'confirm' | 'receipt' abre el flujo al cargar.
// Los tres modales quedan siempre montados y se abren con `open`.
export default function PollsPage({ state = 'ready', initialStep = null }) {
  const [polls, setPolls] = useState(mockPolls);
  const initialFlow = useMemo(
    () => (initialStep ? { pollId: DEMO_POLL_ID, step: initialStep, choice: DEMO_CHOICE } : null),
    [initialStep],
  );
  const [flow, setFlow] = useStartedState(initialFlow);

  const visiblePolls = state === 'ready' ? polls : [];
  // Con el flujo cerrado se usa la consulta de demostración como relleno.
  const poll = getPollById(flow?.pollId ?? DEMO_POLL_ID, polls);
  const step = flow?.step ?? null;
  const chosen = poll.options.find((option) => option.id === flow?.choice);

  function confirmVote() {
    setPolls((previous) => markVoted(previous, flow.pollId));
    setFlow((previous) => ({ ...previous, step: 'receipt' }));
  }

  return (
    <section className={page} aria-labelledby="comunidad-polls-heading">
      <h1 id="comunidad-polls-heading" className="m-0">Votaciones disponibles</h1>

      <CommunityTabs active="votaciones" />

      {visiblePolls.length > 0 ? (
        <ul className="m-0 grid list-none gap-3 p-0">
          {visiblePolls.map((item) => (
            <li key={item.id}>
              <PollCard
                poll={item}
                resultsHref={`?pantalla=45&poll=${item.id}`}
                onParticipate={() => setFlow({ pollId: item.id, step: 'vote', choice: null })}
              />
            </li>
          ))}
        </ul>
      ) : (
        <ListState
          state={state === 'ready' ? 'empty' : state}
          loadingText="Cargando votaciones…"
          errorText="No pudimos cargar las votaciones. Intenta de nuevo."
          emptyText="No hay votaciones disponibles por ahora."
        />
      )}

      <p className="m-0 text-sm text-muted">
        Datos de demostración. No se registran votos reales.
      </p>

      <VoteModal
        open={step === 'vote'}
        onClose={() => setFlow(null)}
        poll={poll}
        choice={flow?.choice ?? null}
        onChoice={(choice) => setFlow((previous) => ({ ...previous, choice }))}
        onReview={() => setFlow((previous) => ({ ...previous, step: 'confirm' }))}
      />
      <ConfirmVoteModal
        open={step === 'confirm'}
        optionLabel={chosen?.label ?? ''}
        onCancel={() => setFlow((previous) => ({ ...previous, step: 'vote' }))}
        onConfirm={confirmVote}
      />
      <VoteReceiptModal open={step === 'receipt'} onClose={() => setFlow(null)} />
    </section>
  );
}
