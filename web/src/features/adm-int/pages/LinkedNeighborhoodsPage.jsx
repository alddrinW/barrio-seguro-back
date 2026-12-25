import { useState } from 'react';
import { Link2, Megaphone } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { Empty, ErrorMessage, Loading } from '../../../shared/components/Feedback.jsx';
import { PageHeader } from '../../../shared/components/PageHeader.jsx';
import { TabPanel, Tabs } from '../../../shared/components/Tabs.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { LinkRequestCard } from '../components/LinkRequestCard.jsx';
import { NeighborhoodCard } from '../components/NeighborhoodCard.jsx';
import { ApproveRequestDialog } from '../modals/ApproveRequestDialog.jsx';
import { CancelLinkDialog } from '../modals/CancelLinkDialog.jsx';
import { ConfirmRequestDialog } from '../modals/ConfirmRequestDialog.jsx';
import { ConfirmShareDialog } from '../modals/ConfirmShareDialog.jsx';
import { LinkDetailModal } from '../modals/LinkDetailModal.jsx';
import { PendingRequestModal } from '../modals/PendingRequestModal.jsx';
import { RejectRequestDialog } from '../modals/RejectRequestDialog.jsx';
import { RequestLinkModal } from '../modals/RequestLinkModal.jsx';
import { ReviewRequestModal } from '../modals/ReviewRequestModal.jsx';
import { ShareAlertModal } from '../modals/ShareAlertModal.jsx';
import { links, splitLinks, withNeighborhood } from '../data/mockNeighborhoods.js';
import { cardGrid, stack } from '../ui.js';

const all = links.map(withNeighborhood);
const byId = (id) => all.find((link) => link.id === id);
// Vínculo de ejemplo para cada estado inicial del visor.
const INITIAL = { detail: 'lk-01', cancel: 'lk-01', pending: 'lk-04', review: 'lk-03', approve: 'lk-03', reject: 'lk-03' };

// ADM-INT 41 · Barrios vinculados (+ 41A/B/C, 42/42A, 43/43A/B, 44/44A).
// `initialModal`: detail | pending | cancel | request | confirm-request | review | approve | reject | share | confirm-share.
export default function LinkedNeighborhoodsPage({ state = 'ready', initialModal = null }) {
  const toast = useToast();
  const [tab, setTab] = useState(initialModal === 'review' || initialModal === 'pending' ? 'pendientes' : 'vinculados');
  const [modal, setModal] = useState(initialModal ? { type: initialModal, link: byId(INITIAL[initialModal]), draft: initialModal === 'confirm-request' ? { neighborhoodId: 'nb-06' } : null } : null);
  const open = (type, link = modal?.link, draft = modal?.draft) => setModal({ type, link, draft });
  const close = () => setModal(null);

  if (state === 'loading') return <Loading message="Cargando vínculos…" />;
  if (state === 'error') return <ErrorMessage onRetry={() => toast.show({ title: 'Reintento simulado' })}>No se pudieron cargar los vínculos.</ErrorMessage>;

  const { active, pending } = state === 'empty' ? { active: [], pending: [] } : splitLinks(all);
  const done = (title, tone = 'success') => { close(); toast.show({ tone, title: `${title} (simulación)`, message: 'No se envió nada real.' }); };

  return (
    <div className={stack}>
      <PageHeader code="ADM-INT 41" title="Barrios vinculados" description="Barrios con los que tu presidencia coordina alertas y mensajes."
        actions={<><Button variant="secondary" onClick={() => open('share', null, null)}><Megaphone size={18} aria-hidden="true" />Compartir alerta</Button><Button onClick={() => open('request', null, null)}><Link2 size={18} aria-hidden="true" />Solicitar vinculación</Button></>} />
      <Tabs idBase="links" label="Vínculos" value={tab} onChange={setTab} tabs={[{ id: 'vinculados', label: 'Vinculados', count: active.length }, { id: 'pendientes', label: 'Pendientes', count: pending.length }]} />
      <TabPanel idBase="links" id="vinculados" value={tab}>
        {active.length === 0 ? <Empty title="Aún no tienes barrios vinculados"><p>Solicita una vinculación para empezar a coordinar.</p></Empty>
          : <div className={cardGrid}>{active.map((link) => <NeighborhoodCard key={link.id} link={link} onOpen={(item) => open('detail', item)} />)}</div>}
      </TabPanel>
      <TabPanel idBase="links" id="pendientes" value={tab}>
        {pending.length === 0 ? <Empty title="No hay solicitudes pendientes" />
          : <div className={cardGrid}>{pending.map((link) => <LinkRequestCard key={link.id} link={link} onReview={(item) => open('review', item)} onOpen={(item) => open('pending', item)} />)}</div>}
      </TabPanel>

      {modal?.link && (
        <>
          <LinkDetailModal open={modal.type === 'detail'} link={modal.link} onClose={close} onCancelLink={() => open('cancel')} />
          <CancelLinkDialog open={modal.type === 'cancel'} link={modal.link} onCancel={() => open('detail')} onConfirm={() => done('Vínculo cancelado', 'warning')} />
          <PendingRequestModal open={modal.type === 'pending'} link={modal.link} onClose={close} />
          <ReviewRequestModal open={modal.type === 'review'} link={modal.link} onClose={close} onApprove={() => open('approve')} onReject={() => open('reject')} />
          <ApproveRequestDialog open={modal.type === 'approve'} link={modal.link} onCancel={() => open('review')} onConfirm={() => done('Vínculo aprobado')} />
          <RejectRequestDialog open={modal.type === 'reject'} link={modal.link} onCancel={() => open('review')} onConfirm={() => done('Solicitud rechazada', 'warning')} />
        </>
      )}
      <RequestLinkModal open={modal?.type === 'request'} onClose={close} onSubmit={(draft) => open('confirm-request', null, draft)} />
      <ConfirmRequestDialog open={modal?.type === 'confirm-request'} neighborhoodId={modal?.draft?.neighborhoodId} onCancel={() => open('request', null, null)} onConfirm={() => done('Solicitud enviada')} />
      <ShareAlertModal open={modal?.type === 'share'} onClose={close} onSubmit={(draft) => open('confirm-share', null, draft)} />
      <ConfirmShareDialog open={modal?.type === 'confirm-share'} count={modal?.draft?.neighborhoodIds?.length ?? 1} onCancel={() => open('share', null, null)} onConfirm={() => done('Alerta lista para compartir')} />
    </div>
  );
}
